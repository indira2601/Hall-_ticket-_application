
import express from 'express';
import { authenticateJWT, authorizeRoles } from '../middleware/auth';
import { getAllStudents, updateStudentFees } from '../services/adminService';

const router = express.Router();

router.get('/students', authenticateJWT, authorizeRoles('admin'), async (req, res) => {
  try {
    const students = await getAllStudents();
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching students' });
  }
});

router.post('/update-fees/:id', authenticateJWT, authorizeRoles('admin'), async (req, res) => {
  try {
    const { feesStatus } = req.body;
    const studentId = req.params.id as string;
    await updateStudentFees(studentId, feesStatus);
    res.json({ message: 'Fees status updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating fees status' });
  }
});

export default router;
