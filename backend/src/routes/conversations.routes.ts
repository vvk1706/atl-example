import { Router } from 'express';
import * as conversationsController from '../controllers/conversations.controller';

const router = Router();

router.post('/', conversationsController.createConversation);
router.get('/', conversationsController.getConversations);
router.get('/:id', conversationsController.getConversationById);
router.delete('/:id', conversationsController.deleteConversation);
router.patch('/:id/end', conversationsController.endConversation);

export default router;

// Made with Bob
