import { store } from '../../common/store';
import type { Meeting, SearchFilters, SearchResult } from '../../../src/types';

class SearchService {
  searchMeetings(
    teamId: string,
    filters: SearchFilters,
    page = 1,
    pageSize = 20
  ): SearchResult<Meeting> {
    let meetings = store.getMeetings(teamId);

    if (filters.query) {
      meetings = store.searchMeetings(filters.query, teamId);
    }

    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      meetings = meetings.filter(m => new Date(m.createdAt) >= fromDate);
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      meetings = meetings.filter(m => new Date(m.createdAt) <= toDate);
    }

    const total = meetings.length;
    const startIndex = (page - 1) * pageSize;
    const results = meetings.slice(startIndex, startIndex + pageSize);

    return {
      results,
      total,
      page,
      pageSize,
    };
  }

  searchInTranscription(
    transcriptionId: string,
    query: string
  ): Array<{ segmentId: string; startTime: number; text: string; matchIndex: number }> {
    const transcription = store.getTranscription(transcriptionId);
    if (!transcription || !query) return [];

    const lowerQuery = query.toLowerCase();
    const matches: Array<{
      segmentId: string;
      startTime: number;
      text: string;
      matchIndex: number;
    }> = [];

    transcription.segments.forEach(segment => {
      const index = segment.text.toLowerCase().indexOf(lowerQuery);
      if (index !== -1) {
        matches.push({
          segmentId: segment.id,
          startTime: segment.startTime,
          text: segment.text,
          matchIndex: index,
        });
      }
    });

    return matches;
  }

  searchBySpeaker(
    transcriptionId: string,
    speakerId: string
  ) {
    const transcription = store.getTranscription(transcriptionId);
    if (!transcription) return [];

    return transcription.segments.filter(s => s.speakerId === speakerId);
  }
}

export const searchService = new SearchService();
