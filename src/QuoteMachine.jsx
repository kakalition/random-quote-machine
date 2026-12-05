import React, { useCallback, useEffect, useState } from 'react';
import quotes from './quotes.js';

const TWEET_BASE = 'https://twitter.com/intent/tweet';

function pickRandomQuotes(count) {
  const pool = [...quotes];
  const picked = [];
  for (let i = 0; i < count && pool.length > 0; i += 1) {
    const index = Math.floor(Math.random() * pool.length);
    picked.push(pool[index]);
    pool.splice(index, 1);
  }
  return picked;
}

export default function QuoteMachine() {
  // Pre-fetch a batch so the machine can hand out distinct quotes immediately
  // and still refill from the network once the batch runs out.
  const [batch, setBatch] = useState(() => pickRandomQuotes(12));
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const current = batch[index] || { text: '', author: '' };

  const newQuote = useCallback(async () => {
    if (index + 1 < batch.length) {
      setIndex(index + 1);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('https://dummyjson.com/quotes/random');
      const data = await response.json();
      setBatch((previous) => [
        ...previous.slice(-2),
        { text: data.quote, author: data.author },
      ]);
      setIndex(3);
    } catch (error) {
      // Offline or the API changed: fall back to the bundled list.
      setBatch(pickRandomQuotes(12));
      setIndex(0);
    } finally {
      setLoading(false);
    }
  }, [batch.length, index]);

  // Keyboard shortcut: space or right arrow fetches a new quote.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.code === 'Space' || event.code === 'ArrowRight') {
        event.preventDefault();
        newQuote();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [newQuote]);

  const tweetHref = `${TWEET_BASE}?text=${encodeURIComponent(
    `"${current.text}" — ${current.author}`
  )}`;

  return (
    <div className="app" id="wrapper">
      <div className="quote-box" id="quote-box">
        <p className="quote-text" id="text">
          <span aria-hidden="true">&ldquo;</span>
          {current.text}
          <span aria-hidden="true">&rdquo;</span>
        </p>
        <p className="quote-author" id="author">
          &mdash; {current.author}
        </p>

        <div className="actions">
          <a
            className="tweet"
            id="tweet-quote"
            href={tweetHref}
            target="_blank"
            rel="noopener noreferrer"
            title="Tweet this quote"
          >
            Tweet
          </a>
          <button
            className="new-quote"
            id="new-quote"
            type="button"
            onClick={newQuote}
            disabled={loading}
          >
            {loading ? 'Loading…' : 'New quote'}
          </button>
        </div>
      </div>
      <p className="hint">Press space or → for another</p>
    </div>
  );
}
