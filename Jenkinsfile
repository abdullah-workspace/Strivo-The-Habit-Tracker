pipeline {
    agent any

    options {
        timestamps()
    }

    environment {
        BACKEND_IMAGE = 'strivo-backend'
        FRONTEND_IMAGE = 'strivo-frontend'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install') {
            steps {
                sh 'npm ci --prefix backend'
                sh 'npm ci --prefix frontend'
            }
        }

        stage('Test') {
            parallel {
                stage('Test backend') {
                    steps {
                        sh 'npm test --prefix backend'
                    }
                }
                stage('Test frontend') {
                    steps {
                        sh 'npm test --prefix frontend'
                    }
                }
            }
        }

        stage('Build Docker images') {
            steps {
                sh 'docker build -t "$BACKEND_IMAGE:$BUILD_NUMBER" ./backend'
                sh 'docker build -t "$FRONTEND_IMAGE:$BUILD_NUMBER" ./frontend'
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKERHUB_USERNAME',
                    passwordVariable: 'DOCKERHUB_PASSWORD'
                )]) {
                    sh '''
                        set -eu
                        printf '%s' "$DOCKERHUB_PASSWORD" | docker login --username "$DOCKERHUB_USERNAME" --password-stdin
                        for image in "$BACKEND_IMAGE" "$FRONTEND_IMAGE"; do
                            docker tag "$image:$BUILD_NUMBER" "$DOCKERHUB_USERNAME/$image:$BUILD_NUMBER"
                            docker tag "$image:$BUILD_NUMBER" "$DOCKERHUB_USERNAME/$image:latest"
                            docker push "$DOCKERHUB_USERNAME/$image:$BUILD_NUMBER"
                            docker push "$DOCKERHUB_USERNAME/$image:latest"
                        done
                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            when {
                branch 'main'
            }
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKERHUB_USERNAME',
                    passwordVariable: 'DOCKERHUB_PASSWORD'
                )]) {
                    sh '''
                        set -eu
                        kubectl apply -f k8s/namespace.yaml
                        kubectl apply -f k8s/configmap.yaml
                        kubectl apply -f k8s/mongo.yaml
                        kubectl apply -f k8s/backend.yaml
                        kubectl apply -f k8s/frontend.yaml
                        kubectl apply -f k8s/backend-hpa.yaml
                        kubectl apply -f monitoring/prometheus-k8s.yaml
                        kubectl apply -f monitoring/grafana-k8s.yaml
                        kubectl set image deployment/backend backend="$DOCKERHUB_USERNAME/$BACKEND_IMAGE:$BUILD_NUMBER" -n strivo
                        kubectl set image deployment/frontend frontend="$DOCKERHUB_USERNAME/$FRONTEND_IMAGE:$BUILD_NUMBER" -n strivo
                        kubectl rollout status deployment/mongo -n strivo --timeout=180s
                        kubectl rollout status deployment/backend -n strivo --timeout=180s
                        kubectl rollout status deployment/frontend -n strivo --timeout=180s
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Strivo pipeline completed successfully.'
        }
        failure {
            echo 'Strivo pipeline failed. Review the stage logs before retrying.'
        }
        always {
            echo "Build ${env.BUILD_NUMBER}: ${currentBuild.currentResult}"
        }
    }
}
