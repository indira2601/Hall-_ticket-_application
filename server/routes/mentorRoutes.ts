
import express from 'express';
import { authenticateJWT, authorizeRoles } from '../middleware/auth';
import { getMentorStudents, updateStudentAcademic } from '../services/mentorService';

const router = express.Router();

router.get('/students', authenticateJWT, authorizeRoles('mentor'), async (req, res) => {
  try {
    const mentorId = (req as any).user.id;
    const students = await getMentorStudents(mentorId);
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching mentees' });
  }
});

router.post('/update-student/:id', authenticateJWT, authorizeRoles('mentor'), async (req, res) => {
  try {
    const { attendance, cgpa } = req.body;
    const studentId = req.params.id as string;
    await updateStudentAcademic(studentId, attendance, cgpa);
    res.json({ message: 'Student academic data updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating student data' });
  }
});

export default router;
