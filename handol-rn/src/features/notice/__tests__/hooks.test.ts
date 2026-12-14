import { QueryClient, type InfiniteData } from '@tanstack/react-query';
import { fetchNoticePage, type NoticePage } from '../api';
import { refreshNoticeFirstPage } from '../hooks';

jest.mock('../api', () => ({ ...jest.requireActual('../api'), fetchNoticePage: jest.fn() }));

const mockFetch = jest.mocked(fetchNoticePage);
const key = ['notice', 'list', false];

const page = (n: number, title = `공지 ${n}`): NoticePage => ({
  page: n,
  total: 20,
  items: [{ id: n, url: `https://example.com/${n}`, title, author: '학생처', createdAt: '2026-12-01T10:00:00' }],
});

function seededClient(): QueryClient {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  client.setQueryData<InfiniteData<NoticePage, number>>(key, { pages: [page(1), page(2)], pageParams: [1, 2] });
  return client;
}

beforeEach(() => mockFetch.mockReset());

describe('refreshNoticeFirstPage', () => {
  it('keeps every loaded page when the refresh fails', async () => {
    const client = seededClient();
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    await refreshNoticeFirstPage(client, false);

    const data = client.getQueryData<InfiniteData<NoticePage, number>>(key);
    expect(data?.pages.map((p) => p.page)).toEqual([1, 2]);
    expect(client.getQueryState(key)?.status).toBe('error');
  });

  it('replaces the loaded pages with the new first page when the refresh succeeds', async () => {
    const client = seededClient();
    mockFetch.mockResolvedValueOnce(page(1, '새 공지'));

    await refreshNoticeFirstPage(client, false);

    const data = client.getQueryData<InfiniteData<NoticePage, number>>(key);
    expect(data?.pages.map((p) => p.items[0].title)).toEqual(['새 공지']);
    expect(data?.pageParams).toEqual([1]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(false, 1);
  });
});
