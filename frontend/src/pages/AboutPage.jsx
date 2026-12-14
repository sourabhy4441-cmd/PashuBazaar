import React from 'react';
import { Link } from 'react-router-dom';

const principles = [
  {
    title: 'Clear listings',
    text: 'Useful animal details, location information and pricing help buyers make informed decisions.'
  },
  {
    title: 'Local discovery',
    text: 'Search by category, breed and location to find animals from sellers near you.'
  },
  {
    title: 'Confident connections',
    text: 'Favorites, inquiries, seller ratings and moderation support safer marketplace conversations.'
  }
];

function AboutPage() {
  return (
    <>
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="badge bg-light text-success mb-3">About PashuBazaar</span>
              <h1 className="display-5 fw-bold mb-3">A simpler way to buy and sell animals locally.</h1>
              <p className="lead text-white-50 mb-0">
                PashuBazaar brings buyers and sellers together through a focused marketplace built for practical animal discovery.
              </p>
            </div>
            <div className="col-lg-4">
              <div className="card-item p-4">
                <span className="category-chip">Our purpose</span>
                <h2 className="h4 fw-bold mt-3">Better information. Better connections.</h2>
                <p className="text-muted mb-0">We help people explore suitable animals, compare listings and start conversations with confidence.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="container py-5">
        <div className="row g-4 align-items-stretch">
          <div className="col-lg-7">
            <div className="card-item h-100 p-4 p-lg-5">
              <p className="text-success fw-semibold mb-2">Built for real marketplace needs</p>
              <h2 className="section-title h2 mb-3">A trusted starting point for every animal journey.</h2>
              <p className="text-muted">
                Whether you are looking for livestock, pets or working animals, PashuBazaar makes the first steps straightforward. Buyers can browse verified marketplace information, save listings and send inquiries. Sellers can present their animals clearly, manage listings and build trust through responsive conversations and ratings.
              </p>
              <p className="text-muted mb-0">
                Our marketplace concept combines local relevance with useful digital tools, so decisions can begin online and continue with the right people offline.
              </p>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="card-item h-100 p-4 p-lg-5">
              <h2 className="h3 fw-bold text-success mb-4">Who PashuBazaar serves</h2>
              <div className="border-bottom pb-3 mb-3">
                <h3 className="h5 fw-bold">Buyers</h3>
                <p className="text-muted mb-0">Compare animals, explore details, save favorites and contact sellers directly.</p>
              </div>
              <div>
                <h3 className="h5 fw-bold">Sellers</h3>
                <p className="text-muted mb-0">Create detailed listings, reach nearby buyers and manage your marketplace activity.</p>
              </div>
            </div>
          </div>
        </div>

        <section className="py-5">
          <div className="d-flex justify-content-between align-items-end gap-3 mb-4">
            <div>
              <p className="text-success fw-semibold mb-2">Marketplace principles</p>
              <h2 className="section-title h2 mb-0">Designed around trust and clarity.</h2>
            </div>
          </div>
          <div className="row g-4">
            {principles.map((principle) => (
              <div className="col-md-4" key={principle.title}>
                <div className="card-item h-100 p-4">
                  <span className="price-pill d-inline-block mb-3">0{principles.indexOf(principle) + 1}</span>
                  <h3 className="h5 fw-bold">{principle.title}</h3>
                  <p className="text-muted mb-0">{principle.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="card-item p-4 p-lg-5 text-center">
          <h2 className="h3 fw-bold mb-2">Ready to explore the marketplace?</h2>
          <p className="text-muted mb-4">Browse current listings or get in touch with the PashuBazaar team.</p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/buy-animals" className="btn btn-success">Browse Animals</Link>
            <Link to="/contact" className="btn btn-outline-success">Contact Us</Link>
          </div>
        </div>
      </main>
    </>
  );
}

export default AboutPage;
