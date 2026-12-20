import { useEffect, useState } from 'react';
import Button from './Button';
import Input from './Input';
import Modal from './Modal';
import Select from './Select';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage, getFieldErrors } from '../utils/apiError';
import {
  HABIT_CATEGORIES,
  getLocalDateString,
  SHORT_WEEKDAY_NAMES,
  WEEKDAY_NAMES
} from '../utils/dateUtils';

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

function getInitialValues(habit) {
  return {
    name: habit?.name || '',
    description: habit?.description || '',
    category: habit?.category || '',
    frequency: habit?.frequency || 'daily',
    scheduledDays: habit?.scheduledDays || [],
    target: habit?.target === undefined ? '' : String(habit.target),
    targetUnit: habit?.targetUnit || '',
    startDate: habit?.startDate ? String(habit.startDate).slice(0, 10) : getLocalDateString()
  };
}

function validateHabit(values) {
  const errors = {};
  if (!values.name.trim()) {
    errors.name = 'Enter a habit name.';
  } else if (values.name.trim().length > 100) {
    errors.name = 'Use 100 characters or fewer.';
  }
  if (values.description.trim().length > 500) {
    errors.description = 'Use 500 characters or fewer.';
  }
  if (!HABIT_CATEGORIES.includes(values.category)) {
    errors.category = 'Choose a category.';
  }
  if (!['daily', 'weekly', 'selectedDays'].includes(values.frequency)) {
    errors.frequency = 'Choose a schedule frequency.';
  } else if (values.frequency === 'daily' && values.scheduledDays.length > 0) {
    errors.scheduledDays = 'Daily habits do not use selected weekdays.';
  } else if (values.frequency !== 'daily' && values.scheduledDays.length === 0) {
    errors.scheduledDays = 'Choose at least one weekday for this schedule.';
  }
  if (values.target.trim() !== '') {
    const target = Number(values.target);
    if (!Number.isFinite(target) || target < 0) {
      errors.target = 'Enter a non-negative number.';
    }
  }
  if (values.targetUnit.trim().length > 40) {
    errors.targetUnit = 'Use 40 characters or fewer.';
  }
  if (!values.startDate) {
    errors.startDate = 'Choose a start date.';
  }
  return errors;
}

export default function HabitFormModal({ open, onClose, habit, onSave }) {
  const [values, setValues] = useState(() => getInitialValues(habit));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { showToast } = useToast();
  const isEditing = Boolean(habit);

  useEffect(() => {
    if (open) {
      setValues(getInitialValues(habit));
      setErrors({});
      setFormError('');
    }
  }, [open, habit]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setFormError('');
  }

  function toggleWeekday(day) {
    setValues((current) => ({
      ...current,
      scheduledDays: current.scheduledDays.includes(day)
        ? current.scheduledDays.filter((selectedDay) => selectedDay !== day)
        : [...current.scheduledDays, day]
    }));
    setErrors((current) => ({ ...current, scheduledDays: '' }));
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateHabit(values);
    setErrors(validationErrors);
    setFormError('');
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const habitDetails = {
      name: values.name.trim(),
      description: values.description.trim(),
      category: values.category,
      frequency: values.frequency,
      scheduledDays: values.frequency === 'daily'
        ? []
        : [...new Set(values.scheduledDays)].sort((left, right) => left - right),
      target: values.target.trim() === '' ? undefined : Number(values.target),
      targetUnit: values.targetUnit.trim(),
      startDate: values.startDate
    };

    setIsSaving(true);
    try {
      await onSave(habitDetails);
      showToast(isEditing ? 'Habit updated.' : 'Habit created.', 'success');
      onClose();
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getApiErrorMessage(error, 'We could not save this habit. Please try again.'));
      showToast(getApiErrorMessage(error, 'We could not save this habit. Please try again.'), 'error');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit habit' : 'Create a habit'}
      labelledBy="habit-form-title"
    >
      <form className="max-h-[75vh] space-y-4 overflow-y-auto pr-1" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div role="alert" className="rounded-control border border-danger/30 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            {formError}
          </div>
        )}
        <Input
          label="Name"
          name="name"
          value={values.name}
          onChange={updateField}
          error={errors.name}
          maxLength={100}
          required
        />
        <Input
          label="Description"
          name="description"
          value={values.description}
          onChange={updateField}
          error={errors.description}
          maxLength={500}
        />
        <Select
          label="Category"
          name="category"
          value={values.category}
          onChange={updateField}
          error={errors.category}
          options={[
            { value: '', label: 'Choose a category' },
            ...HABIT_CATEGORIES.map((category) => ({ value: category, label: category }))
          ]}
          required
        />
        <Select
          label="Frequency"
          name="frequency"
          value={values.frequency}
          onChange={(event) => {
            updateField(event);
            if (event.target.value === 'daily') {
              setValues((current) => ({ ...current, frequency: 'daily', scheduledDays: [] }));
              setErrors((current) => ({ ...current, scheduledDays: '' }));
            }
          }}
          error={errors.frequency}
          options={[
            { value: 'daily', label: 'Daily' },
            { value: 'weekly', label: 'Weekly' },
            { value: 'selectedDays', label: 'Selected days' }
          ]}
          required
        />
        {values.frequency !== 'daily' && (
          <fieldset>
            <legend className="mb-2 text-[13px] font-semibold text-text-primary">Scheduled weekdays</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {WEEKDAY_ORDER.map((day) => (
                <label key={day} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border px-3 text-sm text-text-primary">
                  <input
                    type="checkbox"
                    checked={values.scheduledDays.includes(day)}
                    onChange={() => toggleWeekday(day)}
                    aria-label={WEEKDAY_NAMES[day]}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>{SHORT_WEEKDAY_NAMES[day]}</span>
                </label>
              ))}
            </div>
            {errors.scheduledDays && (
              <p id="scheduled-days-error" role="alert" className="mt-1.5 text-xs text-danger">
                {errors.scheduledDays}
              </p>
            )}
          </fieldset>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Target (optional)"
            name="target"
            type="number"
            min="0"
            step="any"
            value={values.target}
            onChange={updateField}
            error={errors.target}
          />
          <Input
            label="Target unit (optional)"
            name="targetUnit"
            value={values.targetUnit}
            onChange={updateField}
            error={errors.targetUnit}
            maxLength={40}
          />
        </div>
        <Input
          label="Start date"
          name="startDate"
          type="date"
          value={values.startDate}
          onChange={updateField}
          error={errors.startDate}
          required
        />
        <div className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-4 sm:flex-row">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" loading={isSaving}>
            {isEditing ? 'Save changes' : 'Create habit'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export { validateHabit };
