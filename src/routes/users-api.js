import { Router } from 'express';
import {
    deleteUser,
    getUsers,
    updateUser,
} from '../controllers/users.js';
import { requireApiLogin } from '../middleware/auth.js';

const router = Router();

router.use(requireApiLogin);
router.get('/', getUsers);
router.patch('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
