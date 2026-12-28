'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useId, useState, useTransition } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'

import { Modal } from '@/components/feedback/modal'
import { applyActionError } from '@/components/forms/apply-action-error'
import { FormAlert } from '@/components/forms/form-alert'
import { SelectField } from '@/components/forms/select-field'
import { TextField } from '@/components/forms/text-field'
import { useFieldText } from '@/components/forms/use-field-text'
import { Button } from '@/components/ui/button'
import { useRoleText } from '@/components/ui/role-name'
import { PASSWORD_MIN_LENGTH } from '@/config/auth'
import { ROLES } from '@/config/permissions'
import {
  createUserInputSchema,
  editUserFormSchema,
  resetPasswordFormSchema,
} from '@/schemas/user.schema'
import type { AdminUser } from '@/types/user'

import { createUserAction, resetPasswordAction, updateUserAction } from '../actions'

export type UserDialogState =
  | { readonly kind: 'create' }
  | { readonly kind: 'edit'; readonly user: AdminUser }
  | { readonly kind: 'password'; readonly user: AdminUser }

interface UserDialogProps {
  readonly state: UserDialogState | null
  readonly currentEmail: string
  readonly onClose: () => void
  readonly onSaved: (message: string) => void
}

export function UserDialog({ state, currentEmail, onClose, onSaved }: UserDialogProps) {
  const t = useTranslations('adminUsers')
  const titleId = useId()

  let title = t('dialog.passwordTitle')
  if (state?.kind === 'create') title = t('dialog.createTitle')
  if (state?.kind === 'edit') title = t('dialog.editTitle')

  return (
    <Modal open={state !== null} onClose={onClose} labelledBy={titleId}>
      <h2 id={titleId} className="text-2xl">
        {title}
      </h2>
      {state?.kind === 'create' ? (
        <CreateUserForm onCancel={onClose} onSaved={() => onSaved(t('toasts.created'))} />
      ) : null}
      {state?.kind === 'edit' ? (
        <EditUserForm
          user={state.user}
          isSelf={state.user.email === currentEmail}
          onCancel={onClose}
          onSaved={() => onSaved(t('toasts.updated'))}
        />
      ) : null}
      {state?.kind === 'password' ? (
        <ResetPasswordForm
          user={state.user}
          onCancel={onClose}
          onSaved={() => onSaved(t('toasts.passwordReset'))}
        />
      ) : null}
    </Modal>
  )
}

interface FormProps {
  readonly onCancel: () => void
  readonly onSaved: () => void
}

function DialogActions({ pending, onCancel }: { pending: boolean; onCancel: () => void }) {
  const t = useTranslations('adminUsers')
  return (
    <div className="flex flex-wrap gap-4">
      <Button variant="secondary" onClick={onCancel}>
        {t('dialog.cancel')}
      </Button>
      <Button type="submit" disabled={pending}>
        {t('dialog.save')}
      </Button>
    </div>
  )
}

function RoleSelect({
  id,
  error,
  disabled,
  selected,
  registration,
}: {
  readonly id: string
  readonly error: string | undefined
  readonly disabled?: boolean
  readonly selected: (typeof ROLES)[number] | undefined
  readonly registration: object
}) {
  const t = useTranslations('adminUsers')
  const roles = useRoleText()
  return (
    <SelectField
      id={id}
      label={t('fields.role')}
      error={error}
      hint={selected === undefined ? undefined : roles.description(selected)}
      disabled={disabled === true}
      {...registration}
    >
      {ROLES.map((role) => (
        <option key={role} value={role}>
          {roles.label(role)}
        </option>
      ))}
    </SelectField>
  )
}

type CreateValues = z.infer<typeof createUserInputSchema>

function CreateUserForm({ onCancel, onSaved }: FormProps) {
  const t = useTranslations('adminUsers')
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string | undefined>()
  const [pending, startTransition] = useTransition()
  const form = useForm<CreateValues>({
    resolver: zodResolver(createUserInputSchema),
    defaultValues: { displayName: '', email: '', role: 'writer', password: '' },
  })
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form
  const selectedRole = useWatch({ control, name: 'role' })

  const onValid = (values: CreateValues) => {
    setFormError(undefined)
    startTransition(async () => {
      const result = await createUserAction(values)
      if (result.ok) onSaved()
      else applyActionError(result.error, form, setFormError)
    })
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onValid)(event)
      }}
      className="flex flex-col gap-5"
    >
      <TextField
        id="create-displayName"
        label={t('fields.displayName')}
        autoComplete="off"
        error={fieldText(errors.displayName)}
        {...register('displayName')}
      />
      <TextField
        id="create-email"
        label={t('fields.email')}
        type="email"
        autoComplete="off"
        ltr
        error={fieldText(errors.email)}
        {...register('email')}
      />
      <RoleSelect
        id="create-role"
        error={fieldText(errors.role)}
        selected={selectedRole}
        registration={register('role')}
      />
      <TextField
        id="create-password"
        label={t('fields.password')}
        type="password"
        autoComplete="new-password"
        ltr
        hint={t('fields.passwordHint', { min: PASSWORD_MIN_LENGTH })}
        error={fieldText(errors.password)}
        {...register('password')}
      />
      <FormAlert message={formError} />
      <DialogActions pending={pending} onCancel={onCancel} />
    </form>
  )
}

type EditValues = z.infer<typeof editUserFormSchema>

function EditUserForm({
  user,
  isSelf,
  onCancel,
  onSaved,
}: FormProps & { user: AdminUser; isSelf: boolean }) {
  const t = useTranslations('adminUsers')
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string | undefined>()
  const [pending, startTransition] = useTransition()
  const form = useForm<EditValues>({
    resolver: zodResolver(editUserFormSchema),
    defaultValues: { displayName: user.displayName, role: user.role },
  })
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form
  const selectedRole = useWatch({ control, name: 'role' })

  const onValid = (values: EditValues) => {
    setFormError(undefined)
    startTransition(async () => {
      // A person cannot change their own role here; the backend refuses it anyway.
      const changes = isSelf ? { displayName: values.displayName } : values
      const result = await updateUserAction({ id: user.id, ...changes })
      if (result.ok) onSaved()
      else applyActionError(result.error, form, setFormError)
    })
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onValid)(event)
      }}
      className="flex flex-col gap-5"
    >
      <p dir="ltr" className="text-ink-2">
        {user.email}
      </p>
      <TextField
        id="edit-displayName"
        label={t('fields.displayName')}
        autoComplete="off"
        error={fieldText(errors.displayName)}
        {...register('displayName')}
      />
      <RoleSelect
        id="edit-role"
        error={fieldText(errors.role)}
        disabled={isSelf}
        selected={selectedRole}
        registration={register('role')}
      />
      <FormAlert message={formError} />
      <DialogActions pending={pending} onCancel={onCancel} />
    </form>
  )
}

type ResetValues = z.infer<typeof resetPasswordFormSchema>

function ResetPasswordForm({ user, onCancel, onSaved }: FormProps & { user: AdminUser }) {
  const t = useTranslations('adminUsers')
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string | undefined>()
  const [pending, startTransition] = useTransition()
  const form = useForm<ResetValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: '' },
  })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form

  const onValid = (values: ResetValues) => {
    setFormError(undefined)
    startTransition(async () => {
      const result = await resetPasswordAction({ id: user.id, ...values })
      if (result.ok) onSaved()
      else applyActionError(result.error, form, setFormError)
    })
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onValid)(event)
      }}
      className="flex flex-col gap-5"
    >
      <p dir="ltr" className="text-ink-2">
        {user.email}
      </p>
      <TextField
        id="reset-password"
        label={t('fields.password')}
        type="password"
        autoComplete="new-password"
        ltr
        hint={t('fields.passwordHint', { min: PASSWORD_MIN_LENGTH })}
        error={fieldText(errors.password)}
        {...register('password')}
      />
      <FormAlert message={formError} />
      <DialogActions pending={pending} onCancel={onCancel} />
    </form>
  )
}
