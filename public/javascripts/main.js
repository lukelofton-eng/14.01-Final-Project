document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('#primary-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  const commentForm = document.querySelector('#comment-form');
  const authorInput = document.querySelector('#author_name');
  const commentTextarea = document.querySelector('#comment_text');
  const charCountEl = document.querySelector('#char-count');
  const submitBtn = document.querySelector('#submit-comment-btn');
  const feedbackBanner = document.querySelector('#comment-feedback');

  function showFeedback(message, type) {
    if (!feedbackBanner) return;
    feedbackBanner.textContent = message;
    feedbackBanner.className = `feedback-banner ${type === 'error' ? 'is-error' : 'is-success'}`;
  }

  function updateCharCount() {
    if (!commentTextarea || !charCountEl) return;
    charCountEl.textContent = String(commentTextarea.value.length);
  }

  if (commentTextarea) {
    updateCharCount();
    commentTextarea.addEventListener('input', updateCharCount);
  }

  if (commentForm && submitBtn) {
    let isSubmitting = false;

    commentForm.addEventListener('submit', async (event) => {
      if (isSubmitting) {
        event.preventDefault();
        return;
      }

      const nameVal = authorInput ? authorInput.value.trim() : '';
      const textVal = commentTextarea ? commentTextarea.value.trim() : '';

      if (!nameVal) {
        event.preventDefault();
        showFeedback('Please enter your name before posting a comment.', 'error');
        if (authorInput) authorInput.focus();
        return;
      }

      if (!textVal) {
        event.preventDefault();
        showFeedback('Comment cannot be empty or contain only spaces.', 'error');
        if (commentTextarea) commentTextarea.focus();
        return;
      }

      if (textVal.length > 600) {
        event.preventDefault();
        showFeedback('Comments must be 600 characters or fewer.', 'error');
        if (commentTextarea) commentTextarea.focus();
        return;
      }

      isSubmitting = true;
      submitBtn.disabled = true;
      const originalBtnText = submitBtn.textContent;
      submitBtn.textContent = 'Posting...';

      if (window.fetch) {
        event.preventDefault();
        try {
          const response = await fetch('/comments', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-Requested-With': 'XMLHttpRequest'
            },
            body: JSON.stringify({
              author_name: nameVal,
              comment_text: textVal
            })
          });

          const data = await response.json().catch(() => ({}));

          if (!response.ok) {
            showFeedback(data.error || 'Could not post your comment. Please try again.', 'error');
            isSubmitting = false;
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
            return;
          }

          if (authorInput) authorInput.value = '';
          if (commentTextarea) {
            commentTextarea.value = '';
            updateCharCount();
          }
          showFeedback(data.message || 'Thanks for sharing your note with Downtown Donuts!', 'success');

          // Reload page 1 so newly posted comment and server timestamp appear cleanly
          window.location.href = '/comments?page=1&posted=1';
        } catch (err) {
          showFeedback(
            'Unable to reach the server right now. Please check your connection and try again.',
            'error'
          );
          isSubmitting = false;
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  }
});