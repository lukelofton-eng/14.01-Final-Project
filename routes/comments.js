const express = require('express');
const router = express.Router();

const PAGE_SIZE = 10;
const MAX_AUTHOR_LENGTH = 80;
const MAX_COMMENT_LENGTH = 600;

const orderingLinks = [
  { name: 'UberEats', url: 'https://www.ubereats.com' },
  { name: 'DoorDash', url: 'https://www.doordash.com' },
  { name: 'GrubHub', url: 'https://www.grubhub.com' }
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTimestamp(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return 'Just now';
  }
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} ${diffMinutes === 1 ? 'minute' : 'minutes'} ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function validateCommentInput(rawName, rawComment) {
  const author = typeof rawName === 'string' ? rawName.trim().replace(/\s+/g, ' ') : '';
  const text = typeof rawComment === 'string' ? rawComment.trim() : '';

  if (!author) {
    return { error: 'Please enter your name before posting a comment.' };
  }
  if (author.length > MAX_AUTHOR_LENGTH) {
    return { error: `Your name must be ${MAX_AUTHOR_LENGTH} characters or fewer.` };
  }
  if (!text) {
    return { error: 'Comment cannot be empty or contain only spaces.' };
  }
  if (text.length > MAX_COMMENT_LENGTH) {
    return { error: `Comments must be ${MAX_COMMENT_LENGTH} characters or fewer.` };
  }

  return {
    value: {
      author_name: escapeHtml(author),
      comment_text: escapeHtml(text)
    }
  };
}

function fetchCommentsPage(db, requestedPage, callback) {
  if (!db || !db.threadId) {
    return callback(new Error('Database unavailable'));
  }

  db.query('SELECT COUNT(*) AS total FROM comments', (countErr, countRows) => {
    if (countErr) {
      return callback(countErr);
    }

    const totalComments = Number(countRows[0]?.total || 0);
    const totalPages = Math.max(1, Math.ceil(totalComments / PAGE_SIZE));
    const safePage = Math.min(Math.max(1, requestedPage), totalPages);
    const offset = (safePage - 1) * PAGE_SIZE;

    db.query(
      'SELECT id, author_name, comment_text, created_at FROM comments ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?',
      [PAGE_SIZE, offset],
      (rowsErr, rows) => {
        if (rowsErr) {
          return callback(rowsErr);
        }

        const formattedComments = rows.map((row) => ({
          id: row.id,
          author_name: row.author_name,
          comment_text: row.comment_text,
          formattedTime: formatTimestamp(row.created_at),
          isoTime: new Date(row.created_at).toISOString()
        }));

        callback(null, {
          comments: formattedComments,
          currentPage: safePage,
          totalPages,
          totalComments,
          pageSize: PAGE_SIZE
        });
      }
    );
  });
}

router.get('/', (req, res) => {
  const parsedPage = parseInt(req.query.page, 10);
  const requestedPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const flashError = typeof req.query.error === 'string' ? decodeURIComponent(req.query.error) : null;
  const postedSuccess = req.query.posted === '1';

  fetchCommentsPage(req.db, requestedPage, (err, pageData) => {
    if (err) {
      console.error('Failed to load comments:', err.message);
      return res.status(503).render('comments', {
        title: 'Downtown Donuts | Customer Comments',
        activePage: 'comments',
        orderingLinks,
        comments: [],
        currentPage: 1,
        totalPages: 1,
        totalComments: 0,
        maxAuthorLength: MAX_AUTHOR_LENGTH,
        maxCommentLength: MAX_COMMENT_LENGTH,
        errorMessage: 'We are having trouble loading comments right now. Please try again shortly.',
        successMessage: null,
        draftName: '',
        draftComment: ''
      });
    }

    res.render('comments', {
      title: 'Downtown Donuts | Customer Comments',
      activePage: 'comments',
      orderingLinks,
      ...pageData,
      maxAuthorLength: MAX_AUTHOR_LENGTH,
      maxCommentLength: MAX_COMMENT_LENGTH,
      errorMessage: flashError || null,
      successMessage: postedSuccess ? 'Thanks for sharing your note with Downtown Donuts!' : null,
      draftName: '',
      draftComment: ''
    });
  });
});

router.post('/', (req, res) => {
  const wantsJson = req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'));
  const { author_name, comment_text } = req.body || {};
  const validation = validateCommentInput(author_name, comment_text);

  if (validation.error) {
    if (wantsJson) {
      return res.status(400).json({ error: validation.error });
    }
    return res.redirect(`/comments?error=${encodeURIComponent(validation.error)}`);
  }

  if (!req.db || !req.db.threadId) {
    const dbErrMsg = 'Unable to save your comment right now because the service is unavailable.';
    if (wantsJson) {
      return res.status(503).json({ error: dbErrMsg });
    }
    return res.redirect(`/comments?error=${encodeURIComponent(dbErrMsg)}`);
  }

  // Server generates created_at via CURRENT_TIMESTAMP
  req.db.query(
    'INSERT INTO comments (author_name, comment_text, created_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
    [validation.value.author_name, validation.value.comment_text],
    (insertErr, result) => {
      if (insertErr) {
        console.error('Error inserting comment:', insertErr.message);
        const saveErrMsg = 'We could not post your comment right now. Please try again.';
        if (wantsJson) {
          return res.status(500).json({ error: saveErrMsg });
        }
        return res.redirect(`/comments?error=${encodeURIComponent(saveErrMsg)}`);
      }

      if (wantsJson) {
        return fetchCommentsPage(req.db, 1, (fetchErr, pageData) => {
          if (fetchErr) {
            return res.status(201).json({
              id: result.insertId,
              message: 'Comment posted!'
            });
          }
          return res.status(201).json({
            id: result.insertId,
            message: 'Thanks for sharing your note with Downtown Donuts!',
            ...pageData
          });
        });
      }

      return res.redirect('/comments?page=1&posted=1');
    }
  );
});

module.exports = router;