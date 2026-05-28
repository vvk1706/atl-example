import { Request, Response } from 'express';
import { ConversationService } from '../services/conversation.service';
import { MessageService } from '../services/message.service';
import { asyncHandler } from '../middleware/errorHandler';

const conversationService = new ConversationService();
const messageService = new MessageService();

export const createConversation = asyncHandler(async (req: Request, res: Response) => {
  const conversation = await conversationService.createConversation(req.body);
  res.status(201).json(conversation);
});

export const getConversations = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const userId = req.query.userId as string | undefined;

  const result = await conversationService.getConversations(page, limit, userId);
  res.json(result);
});

export const getConversationById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const conversation = await conversationService.getConversationById(id);
  const messages = await messageService.getMessagesByConversationId(id);

  res.json({
    ...conversation,
    messages
  });
});

export const deleteConversation = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  await conversationService.deleteConversation(id);
  res.status(204).send();
});

export const endConversation = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const conversation = await conversationService.endConversation(id);
  res.json(conversation);
});

// Made with Bob
