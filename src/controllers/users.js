import mongoose from 'mongoose';
import {
    deleteUser as removeUser,
    findUsers as findUsersForSession,
    updateUser as saveUserUpdates,
} from '../models/users.js';

const toPublicUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role?.name || null,
});

const getUsers = async (req, res) => {
    try {
        const users = await findUsersForSession(req.user);
        return res.status(200).json(users.map(toPublicUser));
    } catch (error) {
        console.error('Error retrieving users:', error);
        return res.status(500).json({
            message: 'An error occurred while retrieving users.',
        });
    }
};

const validateUpdates = (body) => {
    const allowedFields = new Set([
        'name',
        'username',
        'email',
        'password',
    ]);
    const fields = Object.keys(body);

    if (
        fields.length === 0 ||
        fields.some((field) => !allowedFields.has(field))
    ) {
        return 'Provide at least one supported user field to update.';
    }

    const updates = {};
    for (const field of fields) {
        const value = body[field];
        if (typeof value !== 'string') {
            return `${field} must be a string.`;
        }

        updates[field] = field === 'password' ? value : value.trim();
        if (!updates[field]) {
            return `${field} cannot be empty.`;
        }
    }

    if (
        updates.username &&
        (
            updates.username.length < 3 ||
            updates.username.length > 30 ||
            !/^[a-z0-9_]+$/i.test(updates.username)
        )
    ) {
        return 'Username must contain 3 to 30 characters and use only letters, numbers, or underscores.';
    }

    if (
        updates.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)
    ) {
        return 'Please enter a valid email address.';
    }

    if (updates.password && updates.password.length < 8) {
        return 'Password must contain at least 8 characters.';
    }

    if (updates.username) {
        updates.username = updates.username.toLowerCase();
    }
    if (updates.email) {
        updates.email = updates.email.toLowerCase();
    }

    return updates;
};

const canManageUser = (req, id) => (
    req.user.role === 'admin' || req.user.id === id
);

const updateUser = async (req, res) => {
    const { id } = req.params;

    if (!canManageUser(req, id)) {
        return res.status(403).json({
            message: 'You do not have permission to update this user.',
        });
    }

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            message: 'Invalid user ID.',
        });
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({
            message: 'A user update object is required.',
        });
    }

    const updates = validateUpdates(req.body);
    if (typeof updates === 'string') {
        return res.status(400).json({ message: updates });
    }

    try {
        const user = await saveUserUpdates(id, updates);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        return res.status(200).json(toPublicUser(user));
    } catch (error) {
        if (error.code === 11000) {
            const duplicateUsername =
                error.keyPattern?.username ||
                error.keyValue?.username;
            return res.status(409).json({
                message: duplicateUsername
                    ? 'This username is already taken.'
                    : 'An account with this email already exists.',
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'The supplied user information is invalid.',
            });
        }

        console.error('Error updating user:', error);
        return res.status(500).json({
            message: 'An error occurred while updating the user.',
        });
    }
};

const deleteUser = async (req, res) => {
    const { id } = req.params;

    if (!canManageUser(req, id)) {
        return res.status(403).json({
            message: 'You do not have permission to delete this user.',
        });
    }

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            message: 'Invalid user ID.',
        });
    }

    try {
        const user = await removeUser(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const deletedSelf = req.user.id === user._id.toString();
        if (deletedSelf) {
            await new Promise((resolve, reject) => {
                req.session.destroy((error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
            res.clearCookie('connect.sid', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
            });
        }

        return res.status(200).json({
            message: 'User deleted.',
            deletedSelf,
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        return res.status(500).json({
            message: 'An error occurred while deleting the user.',
        });
    }
};

export {
    getUsers,
    updateUser,
    deleteUser,
};
