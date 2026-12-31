'use client';

import React, { useState } from 'react';
import {
  Star,
  Quote,
  CheckCircle2,
  Sparkles,
  MessageSquarePlus,
  X,
  Send,
} from 'lucide-react';
import { Review } from '@/types';

interface ReviewsSectionProps {
  reviews?: Review[];
}

export default function ReviewsSection({ reviews = [] }: ReviewsSectionProps) {
  const [reviewList, setReviewList] = useState<Review[]>(reviews);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [eventType, setEventType] = useState('Royal Wedding & Reception');
  const [rating, setRating] = useState(5);
  const [location, setLocation] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          eventType,
          rating,
          location: location || 'Tangutur / Prakasam',
          eventDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          comment,
        }),
      });
      if (res.ok) {
        const newRev = await res.json();
        setReviewList([newRev, ...reviewList]);
        setSuccessMsg(true);
        setTimeout(() => {
          setShowModal(false);
          setSuccessMsg(false);
          setName('');
          setComment('');
          setLocation('');
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to submit review', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-14 sm:py-24 bg-[#FDF2F4] text-[#142347] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with 4.9 Star Rating Overview */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-16 gap-5 sm:gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
              <Star className="w-3.5 h-3.5 fill-[#D47A88] text-[#9E4554]" />
              <span>Customer Testimonials</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
              What Families &amp; Guests Say
            </h2>
            <p className="text-sm sm:text-base text-[#625565]">
              Read authentic feedback from families across Tangutur, Ongole, Singarayakonda, and Guntur who celebrated their grand weddings and special occasions with us.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 w-full md:w-auto px-5 py-3 md:py-2.5 rounded-xl bg-white hover:bg-[#F9DDE2] border border-[#E2A8B2] text-[#A64857] font-semibold text-xs tracking-wide transition-all shadow-md shrink-0"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#9E4554]" />
            <span>Write a Review</span>
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {reviewList.slice(0, 6).map((rev) => (
            <div
              key={rev.id}
              className="p-5 sm:p-7 rounded-3xl bg-white/90 border border-[#E8BFC6] hover:border-[#C97380] transition-all flex flex-col justify-between shadow-xl relative"
            >
              <div>
                <Quote className="w-8 h-8 text-[#9E4554]/20 mb-3" />
                {/* Rating Stars */}
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < rev.rating
                          ? 'fill-[#D47A88] text-[#9E4554]'
                          : 'fill-[#F5DADF] text-[#E2B4BC]'
                      }`}
                    />
                  ))}
                  <span className="text-xs font-bold text-[#A64857] ml-2">{rev.rating.toFixed(1)}</span>
                </div>

                <p className="text-sm text-[#364468] leading-relaxed italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[#ECC6CD] flex items-center justify-between">
                <div>
                  <h4 className="font-serif font-bold text-[#142347] text-sm">{rev.customerName}</h4>
                  <div className="text-[11px] text-[#9E4554] mt-0.5">
                    {rev.eventType} • {rev.location || 'Tangutur'}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Write a Review Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-white border border-[#DFB0B8] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
              <div className="flex justify-between items-center border-b border-[#E8BFC6] pb-4 mb-5">
                <div>
                  <h3 className="text-xl font-serif font-bold text-[#142347] flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#9E4554]" />
                    <span>Share Your Experience</span>
                  </h3>
                  <p className="text-xs text-[#625565]">Your feedback helps other families plan their celebrations</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#364468]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {successMsg ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-serif font-bold text-[#142347]">Thank You!</h4>
                  <p className="text-xs text-[#364468]">Your review has been successfully published.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label
                      htmlFor="review-name"
                      className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1"
                    >
                      Your Full Name
                    </label>
                    <input
                      id="review-name"
                      name="customerName"
                      autoComplete="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. S. Venkata Rao"
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="review-event-type"
                        className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1"
                      >
                        Event Type
                      </label>
                      <input
                        id="review-event-type"
                        name="eventType"
                        type="text"
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                        placeholder="Wedding / Reception"
                        className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="review-location"
                        className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1"
                      >
                        Your Town / City
                      </label>
                      <input
                        id="review-location"
                        name="location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Ongole / Tangutur"
                        className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1">
                      Star Rating
                    </span>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          aria-label={`Rate ${star} stars`}
                          onClick={() => setRating(star)}
                          className="p-1 text-[#8C7A88] hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= rating
                                ? 'fill-[#D47A88] text-[#9E4554]'
                                : 'fill-[#F5DADF] text-[#E2B4BC]'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-bold text-[#9E4554] ml-2">{rating} out of 5</span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1"
                    >
                      Your Review & Experience
                    </label>
                    <textarea
                      id="review-comment"
                      name="comment"
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share details about the AC cooling, dining area, stage decoration, parking convenience..."
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <span>Submitting Review...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Review</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
