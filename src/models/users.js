
import bcrypt from 'bcrypt';
import User from './schemas/users.js';

const findUsers = async (user) => {
    const filter = user.role === 'admin' ? {} : { _id: user.id };

    return User.find(filter)
        .select('name username email role')
        .populate('role', 'name')
        .sort({ username: 1 });
};

const updateUser = async (id, updates) => {
    const user = await User.findById(id);

    if (!user) {
        return null;
    }

    if (updates.name !== undefined) {
        user.name = updates.name;
    }
    if (updates.username !== undefined) {
        user.username = updates.username;
    }
    if (updates.email !== undefined) {
        user.email = updates.email;
    }
    if (updates.password !== undefined) {
        user.passwordHash = await bcrypt.hash(updates.password, 12);
    }

    await user.save();
    return user.populate('role', 'name');
};

const deleteUser = async (id) => {
    return User.findByIdAndDelete(id);
};

const createUser = async ({ name, username, email, password, role }) => {
    const normalizedName = name?.trim();
    const normalizedUsername = username?.toLowerCase().trim();
    const normalizedEmail = email?.toLowerCase().trim();

    const passwordHash = await bcrypt.hash(password, 12);

    return User.create({
        name: normalizedName,
        username: normalizedUsername,
        email: normalizedEmail,
        passwordHash,
        role,
    });
};

const findUserByEmail = async (email) => {
    return User.findOne({
        email: email.toLowerCase().trim(),
    }).populate('role');
};

const findUserByUsername = async (username) => {
    return User.findOne({
        username: username.toLowerCase().trim(),
    }).populate('role');
};

const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

export {
    createUser,
    findUsers,
    findUserByEmail,
    findUserByUsername,
    updateUser,
    deleteUser,
    verifyPassword,
};
