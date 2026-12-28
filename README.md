# Garlina — Women's Fashion Boutique

A responsive boutique e-commerce storefront for women's clothing. Garlina features a warm editorial fashion aesthetic, curated product collections, product search and category filters, a shopping bag, and cash-on-delivery checkout.

## Storefront features
- Responsive women's fashion storefront with editorial hero and collection sections.
- Product cards with category, description, price, size and colour options.
- Search and category filtering.
- Shopping bag with quantity controls and item removal.
- Checkout form and Cash on Delivery demo order flow.
- Admin login and product management interface.
- Express API with JSON-file storage for easy local development.

## Tech stack
- Frontend: HTML, CSS, vanilla JavaScript.
- Backend: Node.js, Express.
- Authentication: JWT and bcrypt.
- Storage: JSON files (demo / development use).

## Run locally
Requirements: Node.js 18+ and npm 9+.

```bash
cd garlina/backend
cp .env.example .env
npm install
npm start
```

Open **http://localhost:4000**.

## Admin
- Login: http://localhost:4000/login.html
- Admin panel: http://localhost:4000/admin.html

The development seed admin credentials are configured in `.env.example`. Change the credentials and JWT secret before any public deployment.

## Project structure
```
garlina/
  backend/
    data/                 # Demo product, order and user JSON files
    middleware/
    routes/
    utils/
    .env.example
    package.json
    server.js
  frontend/
    index.html
    styles.css
    app.js
    login.html
    admin.html
    admin.js
```

## Important production notes
This repository is a starter/demo store, not a production-ready commerce platform. JSON file storage is not suitable for concurrent production orders; use a database such as PostgreSQL or MongoDB before launch. Configure HTTPS, secure environment variables, strong admin credentials, backups, input validation and an appropriate payment provider before accepting real orders.

Product photography currently uses remote Unsplash image URLs. Replace these with licensed product photos before commercial use. Demo prices are illustrative and should be updated by the store owner.

---

## 💖 Support My Work

If you find this project helpful, consider supporting my work on Patreon.

[![Support me on Patreon](https://img.shields.io/badge/Support%20me%20on-Patreon-FF424D?style=for-the-badge&logo=patreon&logoColor=white)](https://www.patreon.com/ArafatShuvo)
