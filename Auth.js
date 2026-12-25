// Paste these from Supabase: Project Settings > API (use the anon/publishable key only)
const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
const SUPABASE_KEY = 'YOUR-ANON-KEY';

(() => {
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  let user = null;
  let mode = 'login';
  let resumeCheckout = false;

  const accountBtn = document.createElement('button');
  accountBtn.type = 'button';
  accountBtn.className = 'account-btn';
  accountBtn.textContent = 'Log in';
  document.getElementById('openCartBtn').before(accountBtn);

  document.body.insertAdjacentHTML('beforeend', `
    <dialog class="auth-dialog" aria-labelledby="authTitle">
      <button type="button" class="auth-close" aria-label="Close">&times;</button>
      <h3 id="authTitle"></h3>
      <form id="authForm">
        <label id="nameField">Full name
          <input name="fullName" autocomplete="name">
        </label>
        <label>Email
          <input name="email" type="email" autocomplete="email" required>
        </label>
        <label>Password
          <input name="password" type="password" minlength="6" required>
        </label>
        <p class="auth-message" role="status"></p>
        <button type="submit" class="auth-submit"></button>
      </form>
      <button type="button" class="auth-switch"></button>
    </dialog>`);

  const dialog = document.querySelector('.auth-dialog');
  const form = document.getElementById('authForm');
  const nameField = document.getElementById('nameField');
  const message = dialog.querySelector('.auth-message');
  const submit = dialog.querySelector('.auth-submit');
  const switcher = dialog.querySelector('.auth-switch');

  function setMode(next) {
    mode = next;
    const signup = mode === 'signup';
    document.getElementById('authTitle').textContent = signup ? 'Create your account' : 'Log in';
    submit.textContent = signup ? 'Sign up' : 'Log in';
    switcher.textContent = signup ? 'Have an account? Log in' : 'New here? Sign up';
    nameField.hidden = !signup;
    form.fullName.required = signup;
    form.password.autocomplete = signup ? 'new-password' : 'current-password';
    message.textContent = '';
  }

  function open() {
    form.reset();
    setMode('login');
    dialog.showModal();
  }

  accountBtn.addEventListener('click', async () => {
    if (!user) return open();
    const { error } = await db.auth.signOut();
    if (error) alert(error.message);
  });
  dialog.querySelector('.auth-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { resumeCheckout = false; });
  switcher.addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submit.disabled = true;
    message.textContent = 'Please wait...';
    const email = form.email.value.trim();
    const password = form.password.value;
    try {
      const { data, error } = mode === 'signup'
        ? await db.auth.signUp({ email, password, options: { data: { full_name: form.fullName.value.trim() } } })
        : await db.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.session) {
        message.textContent = 'Check your email to confirm your account, then log in.';
        return;
      }
      user = data.session.user;
      const goToCheckout = resumeCheckout;
      dialog.close();
      if (goToCheckout) document.getElementById('checkoutBtn').click();
    } catch (err) {
      message.textContent = err.message;
    } finally {
      submit.disabled = false;
    }
  });

  db.auth.onAuthStateChange((_event, session) => {
    user = session?.user ?? null;
    accountBtn.textContent = user ? 'Log out' : 'Log in';
    accountBtn.title = user?.email ?? '';
  });

  // Require login before checkout (capture phase runs before script.js)
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#checkoutBtn')) return;
    if (!user) {
      e.stopPropagation();
      open();
      resumeCheckout = true;
      return;
    }
    const name = document.getElementById('customerName');
    const email = document.getElementById('customerEmail');
    name.value ||= user.user_metadata.full_name ?? '';
    email.value ||= user.email;
  }, true);
})();
