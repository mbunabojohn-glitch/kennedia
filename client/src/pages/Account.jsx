import ProfileNameField from '../components/ProfileNameField.jsx'

// Small account settings page linked from the navbar user menu. Holds the
// editable display name for every signed-in user (seekers also keep the field
// on /my-profile).
function Account() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-brand-emerald">
          Account
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
          Account settings
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Update the name shown on your account.
        </p>
      </header>

      <div className="mt-6">
        <ProfileNameField description="This is the name shown on your account. You can change it at any time." />
      </div>
    </div>
  )
}

export default Account
