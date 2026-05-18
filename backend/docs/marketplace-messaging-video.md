# Marketplace, Messaging, and Video Modules

## Marketplace

Base path:

```txt
/api/v1/marketplace
```

Endpoints:

```txt
GET    /categories
POST   /categories
GET    /products
GET    /products/featured
GET    /products/recommendations
GET    /products/:id
POST   /products
PATCH  /products/:id
DELETE /products/:id
POST   /products/:id/media
GET    /wishlist
POST   /products/:id/wishlist
DELETE /products/:id/wishlist
POST   /products/:id/reviews
GET    /sellers/:id
```

Supports product CRUD, categories, product media URLs for images/videos, seller ownership, search, pagination, filtering, featured listings, wishlist, reviews, public seller profiles, and recommendation hooks. Public reads resolve to the default tenant when no bearer token is supplied.

## Messaging

REST base path:

```txt
/api/v1/messaging
```

Socket namespace:

```txt
/messaging
```

REST endpoints:

```txt
GET  /conversations
POST /conversations
GET  /conversations/:id/messages
POST /conversations/:id/messages
POST /conversations/:id/read
GET  /presence/:userId
```

Socket events:

```txt
conversation.join
message.send
typing.start
typing.stop
message.read
presence.updated
message.received
```

The gateway authenticates JWTs during connection and uses Redis-backed Socket.IO scaling through `RedisIoAdapter`. Conversation creation validates that all members belong to the authenticated tenant. Messages support text, image, video, voice note, file, and product payloads through the shared message schema.

## Video Feed

Base path:

```txt
/api/v1/videos
```

Endpoints:

```txt
GET   /feed
GET   /trending
POST  /uploads/direct
POST  /
POST  /:id/interactions
POST  /creators/:creatorId/follow
POST  /creators/:creatorId/unfollow
POST  /livestreams
PATCH /livestreams/:id/start
PATCH /livestreams/:id/end
POST  /livestreams/:id/products
```

The video module is structured for Cloudflare Stream delivery using `streamUid`, direct upload URLs, adaptive HLS/DASH playback URLs, score-based ranking, creator follows, AI recommendation hooks, and livestream product pinning.
