import { Router, type Request, type Response } from 'express';
import { searchService } from '../modules/search';

const router = Router();

router.get('/meetings', (req: Request, res: Response) => {
  const { q, page = '1', pageSize = '20' } = req.query;
  const result = searchService.searchMeetings(
    'default_team',
    { query: q as string },
    parseInt(page as string),
    parseInt(pageSize as string)
  );
  res.json(result);
});

router.get('/transcriptions/:id', (req: Request, res: Response) => {
  const { q } = req.query;
  const matches = searchService.searchInTranscription(
    req.params.id,
    q as string
  );
  res.json({ matches });
});

export default router;
