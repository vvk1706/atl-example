import { Router } from 'express';
import * as messagesController from '../controllers/messages.controller';

const router = Router();

router.post('/:id/messages', messagesController.createMessage);
router.get('/:id/messages', messagesController.getMessages);
router.delete('/:id/messages/:messageId', messagesController.deleteMessage);

export default router;

// Made with Bob
