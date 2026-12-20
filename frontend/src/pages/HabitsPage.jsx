import { useCallback, useEffect, useState } from 'react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import HabitFormModal from '../components/HabitFormModal';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Skeleton from '../components/Skeleton';
import { useToast } from '../context/ToastContext';
import {
  createHabit,
  deleteHabit,
  getHabits,
  updateHabit,
  updateHabitStatus
} from '../services/habitService';
import { getApiErrorMessage } from '../utils/apiError';
import { getScheduleSummary, HABIT_CATEGORIES } from '../utils/dateUtils';

const STATUS_FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'archived', label: 'Archived' }
];

const STATUS_BADGES = {
  active: 'active',
  paused: 'paused',
  archived: 'archived'
};

function HabitSkeletonList() {
  return (
    <div aria-label="Loading habits" className="space-y-4">
      {[0, 1, 2].map((item) => (
        <Card key={item} className="space-y-4">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-10 w-full" />
        </Card>
      ))}
    </div>
  );
}

export default function HabitsPage() {
  const [habits, setHabits] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editingHabit, setEditingHabit] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingHabit, setDeletingHabit] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingHabitId, setUpdatingHabitId] = useState('');
  const { showToast } = useToast();

  const loadHabits = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    const filters = {};
    if (statusFilter !== 'all') filters.status = statusFilter;
    if (categoryFilter !== 'all') filters.category = categoryFilter;
    try {
      const { habits: result } = await getHabits(filters);
      setHabits(result);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'We could not load your habits.'));
    } finally {
      setIsLoading(false);
    }
  }, [categoryFilter, statusFilter]);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  function openCreateModal() {
    setEditingHabit(null);
    setIsFormOpen(true);
  }

  function openEditModal(habit) {
    setEditingHabit(habit);
    setIsFormOpen(true);
  }

  async function saveHabit(details) {
    if (editingHabit) {
      await updateHabit(editingHabit._id, details);
    } else {
      await createHabit(details);
    }
    await loadHabits();
  }

  async function changeStatus(habit, status) {
    setUpdatingHabitId(habit._id);
    try {
      await updateHabitStatus(habit._id, status);
      showToast(`Habit ${status === 'active' ? 'reactivated' : status}.`, 'success');
      await loadHabits();
    } catch (error) {
      showToast(getApiErrorMessage(error, 'We could not update this habit.'), 'error');
    } finally {
      setUpdatingHabitId('');
    }
  }

  async function confirmDelete() {
    if (!deletingHabit) return;
    setIsDeleting(true);
    try {
      await deleteHabit(deletingHabit._id);
      showToast('Habit and its history deleted.', 'success');
      setDeletingHabit(null);
      await loadHabits();
    } catch (error) {
      showToast(getApiErrorMessage(error, 'We could not delete this habit.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  }

  function clearFilters() {
    setStatusFilter('all');
    setCategoryFilter('all');
  }

  const hasFilters = statusFilter !== 'all' || categoryFilter !== 'all';
  const categoryOptions = [
    { value: 'all', label: 'All categories' },
    ...HABIT_CATEGORIES.map((category) => ({ value: category, label: category }))
  ];

  return (
    <div className="mx-auto max-w-content">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-text-secondary">Build routines that support the person you want to become.</p>
          <h1 className="mt-1 text-[30px] font-bold leading-9 tracking-tight text-text-primary">My Habits</h1>
        </div>
        <Button onClick={openCreateModal} className="w-full sm:w-auto">Add habit</Button>
      </header>

      <section aria-label="Habit filters" className="mb-5 grid gap-3 sm:grid-cols-2">
        <Select
          label="Status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={STATUS_FILTERS}
        />
        <Select
          label="Category"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          options={categoryOptions}
        />
      </section>

      {isLoading ? (
        <HabitSkeletonList />
      ) : loadError ? (
        <ErrorState description={loadError} onRetry={loadHabits} />
      ) : habits.length === 0 ? (
        hasFilters ? (
          <Card>
            <EmptyState
              title="No habits match these filters"
              description="Try a different status or category to see more of your habits."
              action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
            />
          </Card>
        ) : (
          <Card>
            <EmptyState
              title="Start with your first habit"
              description="Create a small routine and choose the days that work for you."
              action={<Button onClick={openCreateModal}>Create a habit</Button>}
            />
          </Card>
        )
      ) : (
        <ul aria-label="Your habits" className="space-y-4">
          {habits.map((habit) => {
            const availableStatusActions = habit.status === 'active'
              ? [{ status: 'paused', label: 'Pause' }, { status: 'archived', label: 'Archive' }]
              : habit.status === 'paused'
                ? [{ status: 'active', label: 'Reactivate' }, { status: 'archived', label: 'Archive' }]
                : [{ status: 'active', label: 'Reactivate' }];
            return (
              <li key={habit._id}>
                <Card as="article" className="space-y-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-text-primary">{habit.name}</h2>
                        <Badge variant={STATUS_BADGES[habit.status] || 'neutral'}>{habit.status}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-text-secondary">{habit.category}</p>
                      {habit.description && (
                        <p className="mt-2 text-sm leading-6 text-text-secondary">{habit.description}</p>
                      )}
                    </div>
                    <p className="shrink-0 text-sm font-medium text-text-primary">
                      {getScheduleSummary(habit.frequency, habit.scheduledDays)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 text-sm text-text-secondary">
                    <span>Started {String(habit.startDate).slice(0, 10)}</span>
                    {Number.isFinite(habit.currentStreak) && (
                      <span>{habit.currentStreak} day current streak</span>
                    )}
                    {habit.target !== undefined && (
                      <span>Target: {habit.target}{habit.targetUnit ? ` ${habit.targetUnit}` : ''}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                    <Button variant="secondary" onClick={() => openEditModal(habit)}>Edit</Button>
                    {availableStatusActions.map(({ status, label }) => (
                      <Button
                        key={status}
                        variant="secondary"
                        loading={updatingHabitId === habit._id}
                        disabled={Boolean(updatingHabitId && updatingHabitId !== habit._id)}
                        onClick={() => changeStatus(habit, status)}
                      >
                        {label}
                      </Button>
                    ))}
                    <Button variant="destructive" onClick={() => setDeletingHabit(habit)}>
                      Delete
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <HabitFormModal
        open={isFormOpen}
        habit={editingHabit}
        onClose={() => {
          setIsFormOpen(false);
          setEditingHabit(null);
        }}
        onSave={saveHabit}
      />

      <Modal
        open={Boolean(deletingHabit)}
        onClose={() => setDeletingHabit(null)}
        title="Delete this habit?"
        labelledBy="delete-habit-title"
      >
        <p className="text-sm leading-6 text-text-secondary">
          Deleting <strong className="text-text-primary">{deletingHabit?.name}</strong> also permanently deletes its completion history.
        </p>
        <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
          <Button variant="secondary" onClick={() => setDeletingHabit(null)} disabled={isDeleting}>
            Keep habit
          </Button>
          <Button variant="destructive" loading={isDeleting} onClick={confirmDelete}>
            Delete habit and history
          </Button>
        </div>
      </Modal>

    </div>
  );
}
