import React, { useState } from 'react';

const initialForm = { name: '', email: '', subject: '', message: '' };

function ContactPage() {
  const [formData, setFormData] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setSubmitted(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    setFormData(initialForm);
  };

  return (
    <main className="container py-5">
      <div className="page-header text-center">
        <span className="category-chip">We are here to help</span>
        <h1 className="section-title mt-3 mb-3">Contact PashuBazaar</h1>
        <p className="text-muted mx-auto" style={{ maxWidth: 650 }}>
          Have a question about a listing, your account or the marketplace? Send us a message and our team will review it.
        </p>
      </div>

      <div className="row g-4 align-items-stretch">
        <div className="col-lg-5">
          <div className="card-item h-100 p-4 p-lg-5">
            <h2 className="h3 fw-bold text-success mb-3">Let’s talk marketplace.</h2>
            <p className="text-muted">For listing questions, buyer support or general feedback, use the form and include as much context as possible.</p>
            <div className="border-top pt-4 mt-4">
              <p className="mb-2"><strong>Email</strong></p>
              <p className="text-muted">support@pashubazaar.com</p>
              <p className="mb-2"><strong>Phone</strong></p>
              <p className="text-muted mb-0">+91 98765 43210</p>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="form-card my-0">
            <h2 className="h3 fw-bold mb-4">Send an inquiry</h2>
            {submitted && <div className="alert alert-success" role="status">Thanks for reaching out. Your message has been recorded in this form session.</div>}
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="contact-name">Name</label>
                <input id="contact-name" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="contact-email">Email</label>
                <input id="contact-email" type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="contact-subject">Subject</label>
                <input id="contact-subject" className="form-control" name="subject" value={formData.subject} onChange={handleChange} required />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="contact-message">Message</label>
                <textarea id="contact-message" className="form-control" name="message" rows="6" value={formData.message} onChange={handleChange} required />
              </div>
              <div className="col-12 d-flex justify-content-end">
                <button type="submit" className="btn btn-success px-4">Submit Inquiry</button>
              </div>
            </form>
            <p className="text-muted small mt-3 mb-0">This form is currently frontend-only; no contact-message API is being called.</p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ContactPage;
