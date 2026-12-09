const hookUsersAdmin = async () => {
    const listEl = document.getElementById('users-list');
    const templateEl = document.getElementById('user-card-template');
    const loadingEl = document.getElementById('users-loading');
    const errorEl = document.getElementById('users-error');
    const emptyEl = document.getElementById('users-empty');
    const noticeEl = document.getElementById('users-notice');

    if (!listEl || !templateEl) {
        return;
    }

    let users = [];

    const renderUsers = () => {
        const fragment = document.createDocumentFragment();

        users.forEach((user) => {
            const card = templateEl.content.cloneNode(true);
            const article = card.querySelector('.user-card');
            const form = card.querySelector('.user-edit-form');
            const error = card.querySelector('[data-field="error"]');

            article.dataset.userId = user.id;
            card.querySelector('[data-field="heading"]').textContent = user.name;
            card.querySelector('[data-field="role"]').textContent = user.role || 'Unknown';
            form.elements.name.value = user.name;
            form.elements.username.value = user.username;
            form.elements.email.value = user.email;

            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                error.hidden = true;

                const updates = Object.fromEntries(new FormData(form));
                if (!updates.password) {
                    delete updates.password;
                }

                try {
                    const response = await fetch(`/api/users/${user.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updates),
                    });
                    const payload = await response.json();

                    if (!response.ok) {
                        throw new Error(payload.message || 'Unable to update user.');
                    }

                    users = users.map((entry) => (
                        entry.id === user.id ? payload : entry
                    ));
                    noticeEl.textContent = 'User information updated.';
                    noticeEl.hidden = false;
                    renderUsers();
                } catch (requestError) {
                    error.textContent = requestError.message;
                    error.hidden = false;
                }
            });

            card.querySelector('.user-delete-button').addEventListener('click', async () => {
                if (!window.confirm(`Delete the account for ${user.name}?`)) {
                    return;
                }

                error.hidden = true;

                try {
                    const response = await fetch(`/api/users/${user.id}`, {
                        method: 'DELETE',
                    });
                    const payload = await response.json();

                    if (!response.ok) {
                        throw new Error(payload.message || 'Unable to delete user.');
                    }

                    if (payload.deletedSelf) {
                        window.location.assign('/login?accountDeleted=true');
                        return;
                    }

                    users = users.filter((entry) => entry.id !== user.id);
                    noticeEl.textContent = 'User deleted.';
                    noticeEl.hidden = false;
                    renderUsers();
                } catch (requestError) {
                    error.textContent = requestError.message;
                    error.hidden = false;
                }
            });

            fragment.appendChild(card);
        });

        listEl.replaceChildren(fragment);
        emptyEl.hidden = users.length > 0;
    };

    try {
        const response = await fetch('/api/users');
        const payload = await response.json();

        if (!response.ok) {
            throw new Error(payload.message || 'Unable to load users.');
        }

        users = payload;
        loadingEl.hidden = true;
        renderUsers();
    } catch (error) {
        loadingEl.hidden = true;
        errorEl.textContent = error.message || 'Unable to load users right now.';
        errorEl.hidden = false;
    }
};

document.addEventListener('DOMContentLoaded', hookUsersAdmin);
