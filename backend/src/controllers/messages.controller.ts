import { Request, Response } from 'express';
import { MessageService } from '../services/message.service';
import { asyncHandler } from '../middleware/errorHandler';

const messageService = new MessageService();

export const createMessage = asyncHandler(async (req: Request, res: Response) => {
  const { id: conversationId } = req.params;
  const message = await messageService.createMessage(conversationId, req.body);
  res.status(201).json(message);
});

export const getMessages = asyncHandler(async (req: Request, res: Response) => {
  const { id: conversationId } = req.params;
  const messages = await messageService.getMessagesByConversationId(conversationId);
  res.json(messages);
});

export const deleteMessage = asyncHandler(async (req: Request, res: Response) => {
  const { messageId } = req.params;
  await messageService.deleteMessage(messageId);
  res.status(204).send();
});

// Made with Bob
