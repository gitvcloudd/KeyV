// Old unscoped keys have no book owner. Never apply them to a new title.
export function bookPreference(bookId: string, field: 'mode' | 'pageMode' | 'motion' | 'frame') {
  return 'keyv.reader.book.v1.' + bookId + '.' + field;
}
