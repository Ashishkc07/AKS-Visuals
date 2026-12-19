import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  query,
  where,
  limit,
  getDocs,
  getDocFromServer,
  addDoc,
  deleteDoc,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const ADMIN_EMAIL = 'ashishkc04@gmail.com';
const ALLOWED_SERVICES = [
  'Photography',
  'Videography',
  'Graphic Design',
  'Web Design & SEO',
  'Other',
];
const BASE_FEATURED_COUNT = 6;
const BASE_FEATURED_RATING_SUM = 30; // 6 featured 5-star reviews

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

let auth = null;
let db = null;
let googleProvider = null;
let currentUser = null;
let liveReviews = [];
let pendingDeleteId = null;

// DOM references
const liveListEl = document.getElementById('liveReviewsGrid');
const reviewsAvgEl = document.getElementById('reviewsAvg');
const reviewsCountEl = document.getElementById('reviewsCount');
const reviewsLoadStatus = document.getElementById('reviewsLoadStatus');

const authGateEl = document.getElementById('reviewAuthGate');
const googleSignInBtn = document.getElementById('reviewSignInBtn');
const formWrapEl = document.getElementById('reviewFormWrap');
const reviewerBadgeEl = document.getElementById('reviewerBadge');
const signOutBtn = document.getElementById('reviewSignOutBtn');

const reviewForm = document.getElementById('reviewForm');
const revName = document.getElementById('revName');
const revService = document.getElementById('revService');
const revLocation = document.getElementById('revLocation');
const revComment = document.getElementById('revComment');
const revCharCount = document.getElementById('revCharCount');
const revRatingLabel = document.getElementById('revRatingLabel');
const revSubmitBtn = document.getElementById('revSubmitBtn');
const revStatus = document.getElementById('revStatus');
const starInputs = [...document.querySelectorAll('input[name="revRating"]')];
const starLabels = [...document.querySelectorAll('.star-pick label')];

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function setStatus(el, message, isError = false) {
  if (!el) return;
  el.textContent = message;
  el.classList.toggle('is-error', isError);
}

function formatDate(ts) {
  if (!ts) return 'Just now';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
    if (Number.isNaN(date.getTime())) return 'Recent';
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

function getSelectedRating() {
  const checked = starInputs.find((input) => input.checked);
  return checked ? Number(checked.value) : 5;
}

function syncStarVisuals(previewValue = null) {
  const val = previewValue ?? getSelectedRating();
  starLabels.forEach((label) => {
    const starVal = Number(label.dataset.star);
    label.classList.toggle('is-filled', starVal <= val);
  });
  if (revRatingLabel) {
    const labels = {
      1: '1 / 5 — Needs improvement',
      2: '2 / 5 — Fair',
      3: '3 / 5 — Good',
      4: '4 / 5 — Very good',
      5: '5 / 5 — Excellent',
    };
    revRatingLabel.textContent = labels[val] || `${val} / 5`;
  }
}

function isAdminUser(user) {
  return Boolean(
    user &&
      user.emailVerified === true &&
      typeof user.email === 'string' &&
      user.email.toLowerCase() === ADMIN_EMAIL
  );
}

function updateSummary() {
  const liveCount = liveReviews.length;
  const liveSum = liveReviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  const totalCount = BASE_FEATURED_COUNT + liveCount;
  const avg = (BASE_FEATURED_RATING_SUM + liveSum) / totalCount;

  if (reviewsAvgEl) reviewsAvgEl.textContent = avg.toFixed(1);
  if (reviewsCountEl) {
    reviewsCountEl.textContent = `${totalCount} ${totalCount === 1 ? 'review' : 'reviews'}`;
  }
}

function renderReviews() {
  if (!liveListEl) return;
  liveListEl.replaceChildren();

  liveReviews.forEach((review) => {
    const card = document.createElement('article');
    card.className = 'review-card review-card-live';

    const topRow = document.createElement('div');
    topRow.className = 'review-card-top';

    const stars = document.createElement('div');
    stars.className = 'review-stars';
    const ratingNum = Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5)));
    stars.setAttribute('aria-label', `${ratingNum} out of 5 stars`);
    stars.textContent = '★'.repeat(ratingNum) + '☆'.repeat(5 - ratingNum);

    const dateTag = document.createElement('span');
    dateTag.className = 'review-date';
    dateTag.textContent = formatDate(review.createdAt);

    topRow.append(stars, dateTag);

    const quote = document.createElement('blockquote');
    quote.textContent = `“${review.comment}”`;

    const author = document.createElement('div');
    author.className = 'review-author review-author-row';

    const authorText = document.createElement('div');
    const nameEl = document.createElement('strong');
    nameEl.textContent = review.name;

    const metaEl = document.createElement('span');
    metaEl.textContent = review.location
      ? `${review.serviceType} · ${review.location}`
      : review.serviceType;

    authorText.append(nameEl, metaEl);
    author.append(authorText);

    const canDelete =
      currentUser &&
      (currentUser.uid === review.authorUid || isAdminUser(currentUser));

    if (canDelete) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'review-delete-btn';
      const armed = pendingDeleteId === review.id;
      delBtn.textContent = armed ? 'Confirm?' : 'Delete';
      delBtn.setAttribute(
        'aria-label',
        armed ? `Confirm deleting review by ${review.name}` : `Delete review by ${review.name}`
      );
      delBtn.addEventListener('click', async () => {
        if (pendingDeleteId !== review.id) {
          pendingDeleteId = review.id;
          renderReviews();
          return;
        }
        delBtn.disabled = true;
        delBtn.textContent = 'Removing…';
        try {
          await deleteDoc(doc(db, 'reviews', review.id));
          pendingDeleteId = null;
          liveReviews = liveReviews.filter((item) => item.id !== review.id);
          renderReviews();
          updateSummary();
          setStatus(revStatus, 'Review removed.');
        } catch (error) {
          pendingDeleteId = null;
          delBtn.disabled = false;
          setStatus(revStatus, 'Could not remove that review. Please try again.', true);
          handleFirestoreError(error, OperationType.DELETE, `reviews/${review.id}`);
        }
      });
      author.append(delBtn);
    }

    card.append(topRow, quote, author);
    liveListEl.append(card);
  });

  liveListEl.hidden = liveReviews.length === 0;
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

async function loadReviews() {
  if (!db) return;
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(50)
    );
    const snap = await getDocs(q);
    liveReviews = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const ta = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
    renderReviews();
    updateSummary();
    if (reviewsLoadStatus) reviewsLoadStatus.textContent = '';
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('Quota exceeded')) {
      setStatus(
        reviewsLoadStatus,
        'Live visitor reviews reached today’s free quota and will reset at midnight Pacific.',
        true
      );
      return;
    }
    setStatus(reviewsLoadStatus, 'Showing featured studio reviews right now.', false);
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function syncAuthUI(user) {
  currentUser = user;
  pendingDeleteId = null;

  if (user) {
    if (authGateEl) authGateEl.hidden = true;
    if (formWrapEl) formWrapEl.hidden = false;
    if (reviewerBadgeEl) {
      const display = user.displayName || user.email || 'Signed in';
      reviewerBadgeEl.textContent = `Posting as ${display}`;
    }
    if (revName && !revName.value.trim() && user.displayName) {
      revName.value = user.displayName.slice(0, 60);
    }
  } else {
    if (authGateEl) authGateEl.hidden = false;
    if (formWrapEl) formWrapEl.hidden = true;
    if (reviewerBadgeEl) reviewerBadgeEl.textContent = '';
  }

  renderReviews();
}

function bindEvents() {
  starInputs.forEach((input) => {
    input.addEventListener('change', () => syncStarVisuals());
  });

  starLabels.forEach((label) => {
    label.addEventListener('mouseenter', () => {
      syncStarVisuals(Number(label.dataset.star));
    });
    label.addEventListener('mouseleave', () => syncStarVisuals());
  });

  if (revComment && revCharCount) {
    const updateCount = () => {
      revCharCount.textContent = `${revComment.value.length} / 600`;
    };
    revComment.addEventListener('input', updateCount);
    updateCount();
  }

  if (googleSignInBtn) {
    googleSignInBtn.addEventListener('click', async () => {
      if (!auth || !googleProvider) return;
      googleSignInBtn.disabled = true;
      setStatus(revStatus, '');
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (error) {
        const code = error && typeof error === 'object' ? error.code : '';
        if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
          setStatus(revStatus, 'Sign-in could not be completed. Please try again.', true);
        }
      } finally {
        googleSignInBtn.disabled = false;
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener('click', async () => {
      if (!auth) return;
      await signOut(auth);
      setStatus(revStatus, '');
    });
  }

  if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser || !db) {
        setStatus(revStatus, 'Please sign in with Google before posting a review.', true);
        return;
      }
      if (!currentUser.emailVerified) {
        setStatus(revStatus, 'Please use a verified Google account to post a review.', true);
        return;
      }

      const name = (revName?.value || '').trim().slice(0, 60);
      const serviceType = (revService?.value || '').trim();
      const location = (revLocation?.value || '').trim().slice(0, 50);
      const comment = (revComment?.value || '').trim().slice(0, 600);
      const rating = getSelectedRating();

      [revName, revService, revLocation, revComment].forEach((el) => {
        if (el) el.classList.remove('is-invalid');
      });

      if (name.length < 2) {
        revName?.classList.add('is-invalid');
        revName?.focus();
        setStatus(revStatus, 'Please enter your name (at least 2 characters).', true);
        return;
      }
      if (!ALLOWED_SERVICES.includes(serviceType)) {
        revService?.classList.add('is-invalid');
        revService?.focus();
        setStatus(revStatus, 'Please choose a service from the list.', true);
        return;
      }
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        setStatus(revStatus, 'Please select a star rating from 1 to 5.', true);
        return;
      }
      if (comment.length < 10) {
        revComment?.classList.add('is-invalid');
        revComment?.focus();
        setStatus(revStatus, 'Please write at least 10 characters in your review.', true);
        return;
      }

      if (revSubmitBtn) {
        revSubmitBtn.disabled = true;
        revSubmitBtn.textContent = 'Publishing…';
      }
      setStatus(revStatus, '');

      const payload = {
        authorUid: currentUser.uid,
        name,
        serviceType,
        location,
        rating,
        comment,
        status: 'published',
        createdAt: serverTimestamp(),
      };

      try {
        await addDoc(collection(db, 'reviews'), payload);
        reviewForm.reset();
        if (revName && currentUser.displayName) {
          revName.value = currentUser.displayName.slice(0, 60);
        }
        const fiveStar = starInputs.find((i) => i.value === '5');
        if (fiveStar) fiveStar.checked = true;
        syncStarVisuals();
        if (revCharCount) revCharCount.textContent = '0 / 600';
        await loadReviews();
        setStatus(revStatus, 'Thank you — your review is now live on the site.');
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        if (msg.includes('Quota exceeded')) {
          setStatus(
            revStatus,
            'Daily review quota reached. Please try again after midnight Pacific.',
            true
          );
          return;
        }
        setStatus(revStatus, 'Could not publish your review. Please try again.', true);
        handleFirestoreError(error, OperationType.CREATE, 'reviews');
      } finally {
        if (revSubmitBtn) {
          revSubmitBtn.disabled = false;
          revSubmitBtn.textContent = 'Publish Review';
        }
      }
    });
  }
}

async function init() {
  syncStarVisuals();
  bindEvents();
  updateSummary();

  if (typeof window === 'undefined' || !liveListEl) return;

  try {
    const res = await fetch('./firebase-applet-config.json');
    if (!res.ok) throw new Error('Unable to load Firebase configuration');
    const cfg = await res.json();
    const app = initializeApp(cfg);
    auth = getAuth(app);
    db = getFirestore(app, cfg.firestoreDatabaseId);
    googleProvider = new GoogleAuthProvider();

    onAuthStateChanged(auth, (user) => syncAuthUI(user));
    testConnection();
    await loadReviews();
  } catch (error) {
    console.error('Review service initialization failed:', error);
    setStatus(reviewsLoadStatus, 'Showing featured studio reviews right now.');
    if (authGateEl) {
      setStatus(revStatus, 'Review submission is temporarily unavailable. You can still share a review on WhatsApp.', true);
    }
  }
}

init();
