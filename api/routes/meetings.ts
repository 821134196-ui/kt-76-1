import { Router, type Request, type Response } from 'express';
import { store } from '../common/store';
import { audioService } from '../modules/audio';
import { transcriptionService } from '../modules/transcription';
import { summaryService } from '../modules/summary';
import { searchService } from '../modules/search';
import { taskQueueService } from '../modules/task-queue';

const router = Router();
const TEAM_ID = 'default_team';

router.get('/', (req: Request, res: Response) => {
  const { q, page = '1', pageSize = '20' } = req.query;
  const result = searchService.searchMeetings(
    TEAM_ID,
    { query: q as string },
    parseInt(page as string),
    parseInt(pageSize as string)
  );
  res.json(result);
});

router.post('/', (req: Request, res: Response) => {
  const { title } = req.body;
  const meeting = store.createMeeting({
    teamId: TEAM_ID,
    createdBy: 'default_user',
    title,
    status: 'created',
  });
  res.json(meeting);
});

router.get('/:id', (req: Request, res: Response) => {
  const meeting = store.getMeeting(req.params.id);
  if (!meeting) {
    return res.status(404).json({ error: 'Meeting not found' });
  }
  
  const audio = audioService.getAudioByMeeting(req.params.id);
  const transcription = transcriptionService.getTranscriptionByMeeting(req.params.id);
  const summary = summaryService.getSummaryByMeeting(req.params.id);
  
  res.json({
    meeting,
    audio,
    transcription,
    summary,
  });
});

router.post('/:id/upload', async (req: Request, res: Response) => {
  const { fileName, fileSize } = req.body;
  const audio = await audioService.uploadAudio(
    req.params.id,
    fileName,
    fileSize,
    Buffer.from('')
  );
  res.json(audio);
});

router.post('/:id/transcribe', async (req: Request, res: Response) => {
  const meetingId = req.params.id;
  const meeting = store.getMeeting(meetingId);
  if (!meeting) {
    return res.status(404).json({ error: 'Meeting not found' });
  }

  const audio = audioService.getAudioByMeeting(meetingId);
  if (!audio) {
    return res.status(400).json({ error: 'No audio uploaded' });
  }

  const { transcriptionId, taskId } = await transcriptionService.createTranscription(
    meetingId,
    audio.id
  );

  await taskQueueService.addTask('transcription', {
    transcriptionId,
    audioUrl: audio.fileUrl,
  });

  store.updateMeeting(meetingId, { status: 'processing' });

  res.json({ transcriptionId, taskId, status: 'queued' });
});

router.get('/:id/transcription', (req: Request, res: Response) => {
  const transcription = transcriptionService.getTranscriptionByMeeting(req.params.id);
  if (!transcription) {
    return res.status(404).json({ error: 'Transcription not found' });
  }
  res.json(transcription);
});

router.patch('/transcriptions/:id/segments/:segmentId', (req: Request, res: Response) => {
  const { text } = req.body;
  const segment = transcriptionService.updateSegment(
    req.params.id,
    req.params.segmentId,
    text
  );
  if (!segment) {
    return res.status(404).json({ error: 'Segment not found' });
  }
  res.json(segment);
});

router.post('/:id/summarize', async (req: Request, res: Response) => {
  const meetingId = req.params.id;
  const transcription = transcriptionService.getTranscriptionByMeeting(meetingId);
  
  if (!transcription) {
    return res.status(400).json({ error: 'Transcription not found' });
  }

  const { summaryId, taskId } = await summaryService.createSummary(
    meetingId,
    transcription.id
  );

  await taskQueueService.addTask('summary', {
    summaryId,
    transcriptionId: transcription.id,
  });

  res.json({ summaryId, taskId, status: 'queued' });
});

router.get('/:id/summary', (req: Request, res: Response) => {
  const summary = summaryService.getSummaryByMeeting(req.params.id);
  if (!summary) {
    return res.status(404).json({ error: 'Summary not found' });
  }
  res.json(summary);
});

router.get('/:id/summary/export', (req: Request, res: Response) => {
  const summary = summaryService.getSummaryByMeeting(req.params.id);
  if (!summary) {
    return res.status(404).json({ error: 'Summary not found' });
  }
  const markdown = summaryService.exportMarkdown(summary.id);
  res.setHeader('Content-Type', 'text/markdown');
  res.setHeader('Content-Disposition', `attachment; filename="meeting-${req.params.id}.md"`);
  res.send(markdown);
});

router.get('/tasks/:taskId', (req: Request, res: Response) => {
  const task = taskQueueService.getTask(req.params.taskId);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

export default router;
