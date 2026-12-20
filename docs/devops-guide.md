# Strivo DevOps Guide

This guide covers local containers, Jenkins CI/CD, and a Kubernetes demo. Do not
commit `.env`, Docker Hub credentials, Kubernetes credentials, or real secrets.
The checked-in `.env.example` and `k8s/secret-template.yaml` contain placeholders,
not deployment credentials.

## 1. Run locally with Docker Compose

Requirements: Docker Engine/Desktop with the Compose v2 plugin.

From the repository root in PowerShell:

```powershell
$env:JWT_SECRET = 'replace-this-with-a-private-random-secret-of-at-least-32-bytes'
docker compose config
docker compose build
docker compose up -d
docker compose ps
Invoke-RestMethod http://localhost:8080/api/health
```

The Compose file takes the database URI, JWT expiry, CORS origins, and port from
the root `.env.example`. Supply a private `JWT_SECRET` through the shell or the
ignored root `.env` file; the short built-in default deliberately fails backend
JWT validation. Never use the example placeholder as a real deployment secret.
The frontend is served at `http://localhost:8080`, and its relative `/api` requests
are reverse-proxied by Nginx to the backend. MongoDB data persists in the named
`mongo-data` volume and is not published to the host.

Stop the containers without deleting data:

```powershell
docker compose down
```

To delete the database volume as well (irreversible):

```powershell
docker compose down --volumes
```

## 2. Build and push Docker images manually

Create public or private Docker Hub repositories named `strivo-backend` and
`strivo-frontend`. Replace `DOCKERHUB_USERNAME` below with the account name and
use a private Docker Hub access token when prompted; do not put it in a command
or source file.

```powershell
docker build -t DOCKERHUB_USERNAME/strivo-backend:latest .\backend
docker build -t DOCKERHUB_USERNAME/strivo-frontend:latest .\frontend
docker login --username DOCKERHUB_USERNAME
docker push DOCKERHUB_USERNAME/strivo-backend:latest
docker push DOCKERHUB_USERNAME/strivo-frontend:latest
docker logout
```

Use an immutable release tag in addition to `latest` for repeatable deployments:

```powershell
$tag = '1.0.0'
docker tag DOCKERHUB_USERNAME/strivo-backend:latest "DOCKERHUB_USERNAME/strivo-backend:$tag"
docker tag DOCKERHUB_USERNAME/strivo-frontend:latest "DOCKERHUB_USERNAME/strivo-frontend:$tag"
docker push "DOCKERHUB_USERNAME/strivo-backend:$tag"
docker push "DOCKERHUB_USERNAME/strivo-frontend:$tag"
```

## 3. Install Jenkins on an Azure Ubuntu VM

Provision an Ubuntu VM, allow inbound SSH and the Jenkins UI port only as needed,
and prefer restricting the UI rule to your trusted IP. Use SSH keys and keep the
VM patched. Install Java 17 and Jenkins using the official Jenkins Debian package
repository instructions for Ubuntu:

```bash
sudo apt update
sudo apt install -y fontconfig openjdk-17-jre
java -version
```

Add the current Jenkins LTS repository using the official instructions at
<https://www.jenkins.io/doc/book/installing/linux/>. Then install and start it:

```bash
sudo apt update
sudo apt install -y jenkins
sudo systemctl enable --now jenkins
sudo systemctl status jenkins --no-pager
```

Open `http://VM_PUBLIC_IP:8080` only after applying a restricted network rule.
Retrieve the one-time setup password on the VM:

```bash
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```

Complete the setup wizard, install suggested plugins, and add the **Pipeline**,
**Git**, and **Docker Pipeline** plugins if they are not already installed. Give
the Jenkins agent Docker access using a dedicated least-privilege setup; adding a
user to the Docker group grants root-equivalent access. Ensure the agent has
Docker, kubectl, Git, and Node.js 20.19+ available. Configure a Kubernetes
context on the agent before enabling the deploy stage.

In **Manage Jenkins → Credentials**, add a Username with password credential with
ID `dockerhub-creds`; use the Docker Hub username and an access token as the
password. Do not paste credentials into the Jenkinsfile.

## 4. Connect the GitHub webhook

1. In Jenkins, install/configure the GitHub integration and create a Multibranch
   Pipeline (or a Pipeline linked to the repository) that loads the root
   `Jenkinsfile`.
2. Ensure Jenkins is reachable by GitHub over HTTPS. Prefer a TLS reverse proxy
   and a restricted firewall rather than exposing the Jenkins service directly.
3. In the GitHub repository, open **Settings → Webhooks → Add webhook**.
4. Set the payload URL to `https://YOUR_JENKINS_HOST/github-webhook/`, content
   type to `application/json`, and select push events.
5. Configure a webhook secret in both GitHub and Jenkins if supported by the
   integration. Keep the value in the respective credential settings only.
6. Save, inspect the webhook's recent deliveries, and confirm a push starts the
   pipeline. Tests must pass before image publishing; Kubernetes deployment runs
   only for the `main` branch.

## 5. Prepare Kubernetes

Choose **one** local demo option or use an already configured Azure Kubernetes
cluster. For a local Minikube cluster:

```powershell
minikube start --driver=docker
minikube addons enable metrics-server
kubectl get nodes
```

For a kubeadm cluster, use the official
<https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/> guide
on supported Linux hosts, install a compatible container runtime and CNI plugin,
then verify `kubectl get nodes`. Install or enable Metrics Server; the backend
HPA requires its resource metrics.

Set `imagePullPolicy`/Docker Hub visibility as appropriate for the cluster. The
manifest image names use `DOCKERHUB_USERNAME` as an obvious placeholder. Replace
it in `k8s/backend.yaml` and `k8s/frontend.yaml` with the Docker Hub namespace
before applying manually. Jenkins applies the manifests and sets the versioned
image names from the `dockerhub-creds` username.

Create the namespace and secret once. Make a private copy of the secret template,
replace its placeholder with a random JWT secret of at least 32 bytes, and apply
that copy; never commit the filled file:

```powershell
kubectl apply -f .\k8s\namespace.yaml
Copy-Item .\k8s\secret-template.yaml .\k8s\secret.yaml
notepad .\k8s\secret.yaml
kubectl apply -f .\k8s\secret.yaml
Remove-Item .\k8s\secret.yaml
```

Alternatively, create the secret directly without saving it to a manifest:

```powershell
$jwtSecret = Read-Host 'Enter a private JWT secret (at least 32 bytes)'
kubectl create secret generic strivo-secrets --namespace strivo --from-literal="JWT_SECRET=$jwtSecret"
```

The Kubernetes `ConfigMap` uses `CORS_ORIGINS=http://localhost:30080` for the
default local demo. Update `k8s/configmap.yaml` to the browser-visible frontend
origin when using another hostname, then apply the ConfigMap again.

## 6. Deploy and verify

Manual deployment after pushing images:

```powershell
kubectl apply -f .\k8s\namespace.yaml
kubectl apply -f .\k8s\configmap.yaml
kubectl apply -f .\k8s\mongo.yaml
kubectl apply -f .\k8s\backend.yaml
kubectl apply -f .\k8s\frontend.yaml
kubectl apply -f .\k8s\backend-hpa.yaml
kubectl set image deployment/backend backend=DOCKERHUB_USERNAME/strivo-backend:latest -n strivo
kubectl set image deployment/frontend frontend=DOCKERHUB_USERNAME/strivo-frontend:latest -n strivo
kubectl rollout status deployment/mongo -n strivo
kubectl rollout status deployment/backend -n strivo
kubectl rollout status deployment/frontend -n strivo
kubectl get pods,services,hpa -n strivo
```

For Minikube, get the frontend URL with:

```powershell
minikube service frontend --namespace strivo --url
```

The frontend Service is NodePort `30080`; backend and MongoDB remain ClusterIP
services inside the cluster. Apply a valid secret before starting the backend.

## 7. Demonstrate self-healing and rollback

Delete one frontend pod and watch the Deployment replace it:

```powershell
kubectl get pods -n strivo -l app=frontend
kubectl delete pod -n strivo -l app=frontend --wait=false
kubectl get pods -n strivo -l app=frontend --watch
```

Press `Ctrl+C` after replacement pods become Ready. Demonstrate rollback after a
newer backend rollout:

```powershell
kubectl rollout history deployment/backend -n strivo
kubectl rollout undo deployment/backend -n strivo
kubectl rollout status deployment/backend -n strivo
kubectl get deployment/backend -n strivo
```

The backend HPA scales between two and five replicas when CPU exceeds its target;
verify its metrics with `kubectl get hpa -n strivo`.

## 8. Run Prometheus and Grafana locally

With the Compose stack running, Prometheus and Grafana start with the same
configuration:

```powershell
docker compose up -d prometheus grafana
Invoke-WebRequest http://localhost:9090/api/v1/targets
Invoke-WebRequest http://localhost:3001/api/health
```

Open Grafana at `http://localhost:3001` and sign in with the demo credentials
shown in `docker-compose.yml`. Change the Grafana admin password before exposing
Grafana outside a local development environment.

The backend exposes Prometheus text metrics at `http://localhost:8080/metrics`
only from the Compose `backend` service path. Use `docker compose exec backend`
or the internal network for metric access if needed. The dashboard is provisioned
automatically in Grafana and shows request rate, request latency, process memory,
and HTTP response status counts.

## 9. Deploy and verify monitoring in Kubernetes

Apply Prometheus and Grafana after the application manifests:

```powershell
kubectl apply -f .\monitoring\prometheus-k8s.yaml
kubectl apply -f .\monitoring\grafana-k8s.yaml
kubectl get pods,services -n strivo
kubectl rollout status deployment/prometheus -n strivo
kubectl rollout status deployment/grafana -n strivo
```

Prometheus is available on NodePort `30091` and Grafana on NodePort `30090`.
For a local cluster, open the URLs returned by `minikube service`, or use port
forwarding:

```powershell
kubectl port-forward -n strivo service/prometheus 9090:9090
kubectl port-forward -n strivo service/grafana 3000:3000
```

In Prometheus, open **Status → Targets** and confirm `strivo-backend` is `UP`.
Open `http://localhost:3000`, sign in with the demo credentials, and verify the
provisioned **Strivo Overview** dashboard. The Kubernetes manifests use demo
Grafana credentials and in-memory Grafana storage; use a Kubernetes Secret and
persistent storage before a production deployment.
