import { describe, expect, it } from 'vitest';
import { extractLinks } from './links';

describe('extractLinks', () => {
  it('finds each web address once, without the surrounding punctuation', () => {
    expect(
      extractLinks(
        'Voir https://exemple.fr/a?b=1, puis (http://exemple.fr/c).\nhttps://exemple.fr/a?b=1 !',
      ),
    ).toEqual(['https://exemple.fr/a?b=1', 'http://exemple.fr/c']);
  });

  it('keeps parentheses that belong to the address', () => {
    expect(extractLinks('https://fr.wikipedia.org/wiki/Lyon_(ville)')).toEqual([
      'https://fr.wikipedia.org/wiki/Lyon_(ville)',
    ]);
  });

  it('ignores every other scheme', () => {
    expect(extractLinks('javascript:alert(1) file:///c:/a data:text/html,a http://')).toEqual([]);
  });
});
