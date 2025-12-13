
# API Testing Examples

Base URL: `http://localhost:4000`

## Health Check

```bash
curl http://localhost:4000/health
```

## Users

### Create User

```bash
curl -X POST http://localhost:4000/user \
  -H "Content-Type: application/json" \
  -d '{
    "login": "john_doe",
    "password": "password123"
  }'
```

Response:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "login": "john_doe",
  "version": 1,
  "createdAt": 1703001600000,
  "updatedAt": 1703001600000
}
```

### Get All Users

```bash
curl http://localhost:4000/user
```

### Get User by ID

```bash
curl http://localhost:4000/user/550e8400-e29b-41d4-a716-446655440000
```

### Update Password

```bash
curl -X PUT http://localhost:4000/user/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "oldPassword": "password123",
    "newPassword": "newpassword456"
  }'
```

### Delete User

```bash
curl -X DELETE http://localhost:4000/user/550e8400-e29b-41d4-a716-446655440000
```

---

## Artists

### Create Artist

```bash
curl -X POST http://localhost:4000/artist \
  -H "Content-Type: application/json" \
  -d '{
    "name": "The Beatles",
    "grammy": true
  }'
```

Response:
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "The Beatles",
  "grammy": true
}
```

### Get All Artists

```bash
curl http://localhost:4000/artist
```

### Get Artist by ID

```bash
curl http://localhost:4000/artist/660e8400-e29b-41d4-a716-446655440001
```

### Update Artist

```bash
curl -X PUT http://localhost:4000/artist/660e8400-e29b-41d4-a716-446655440001 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "The Beatles",
    "grammy": true
  }'
```

### Delete Artist

```bash
curl -X DELETE http://localhost:4000/artist/660e8400-e29b-41d4-a716-446655440001
```

---

## Albums

### Create Album

```bash
curl -X POST http://localhost:4000/album \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Abbey Road",
    "year": 1969,
    "artistId": "660e8400-e29b-41d4-a716-446655440001"
  }'
```

### Create Album without Artist

```bash
curl -X POST http://localhost:4000/album \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Unknown Album",
    "year": 2023,
    "artistId": null
  }'
```

### Get All Albums

```bash
curl http://localhost:4000/album
```

### Get Album by ID

```bash
curl http://localhost:4000/album/770e8400-e29b-41d4-a716-446655440002
```

### Update Album

```bash
curl -X PUT http://localhost:4000/album/770e8400-e29b-41d4-a716-446655440002 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Abbey Road (Remastered)",
    "year": 1969,
    "artistId": "660e8400-e29b-41d4-a716-446655440001"
  }'
```

### Delete Album

```bash
curl -X DELETE http://localhost:4000/album/770e8400-e29b-41d4-a716-446655440002
```

---

## Tracks

### Create Track

```bash
curl -X POST http://localhost:4000/track \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Come Together",
    "duration": 259,
    "artistId": "660e8400-e29b-41d4-a716-446655440001",
    "albumId": "770e8400-e29b-41d4-a716-446655440002"
  }'
```

### Create Track without Album/Artist

```bash
curl -X POST http://localhost:4000/track \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Unknown Track",
    "duration": 180,
    "artistId": null,
    "albumId": null
  }'
```

### Get All Tracks

```bash
curl http://localhost:4000/track
```

### Get Track by ID

```bash
curl http://localhost:4000/track/880e8400-e29b-41d4-a716-446655440003
```

### Update Track

```bash
curl -X PUT http://localhost:4000/track/880e8400-e29b-41d4-a716-446655440003 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Come Together (Remastered)",
    "duration": 259,
    "artistId": "660e8400-e29b-41d4-a716-446655440001",
    "albumId": "770e8400-e29b-41d4-a716-446655440002"
  }'
```

### Delete Track

```bash
curl -X DELETE http://localhost:4000/track/880e8400-e29b-41d4-a716-446655440003
```

---

## Favorites

### Get All Favorites

```bash
curl http://localhost:4000/favs
```

Response:
```json
{
  "artists": [],
  "albums": [],
  "tracks": []
}
```

### Add Artist to Favorites

```bash
curl -X POST http://localhost:4000/favs/artist/660e8400-e29b-41d4-a716-446655440001
```

### Remove Artist from Favorites

```bash
curl -X DELETE http://localhost:4000/favs/artist/660e8400-e29b-41d4-a716-446655440001
```

### Add Album to Favorites

```bash
curl -X POST http://localhost:4000/favs/album/770e8400-e29b-41d4-a716-446655440002
```

### Remove Album from Favorites

```bash
curl -X DELETE http://localhost:4000/favs/album/770e8400-e29b-41d4-a716-446655440002
```

### Add Track to Favorites

```bash
curl -X POST http://localhost:4000/favs/track/880e8400-e29b-41d4-a716-446655440003
```

### Remove Track from Favorites

```bash
curl -X DELETE http://localhost:4000/favs/track/880e8400-e29b-41d4-a716-446655440003
```

---

## Complete Workflow Example

```bash
# 1. Create User
USER_ID=$(curl -s -X POST http://localhost:4000/user \
  -H "Content-Type: application/json" \
  -d '{"login":"john","password":"123"}' | jq -r '.id')

# 2. Create Artist
ARTIST_ID=$(curl -s -X POST http://localhost:4000/artist \
  -H "Content-Type: application/json" \
  -d '{"name":"Pink Floyd","grammy":true}' | jq -r '.id')

# 3. Create Album
ALBUM_ID=$(curl -s -X POST http://localhost:4000/album \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"The Wall\",\"year\":1979,\"artistId\":\"$ARTIST_ID\"}" | jq -r '.id')

# 4. Create Track
TRACK_ID=$(curl -s -X POST http://localhost:4000/track \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Another Brick in the Wall\",\"duration\":238,\"artistId\":\"$ARTIST_ID\",\"albumId\":\"$ALBUM_ID\"}" | jq -r '.id')

# 5. Add to Favorites
curl -X POST http://localhost:4000/favs/artist/$ARTIST_ID
curl -X POST http://localhost:4000/favs/album/$ALBUM_ID
curl -X POST http://localhost:4000/favs/track/$TRACK_ID

# 6. Get Favorites
curl http://localhost:4000/favs | jq

# 7. Cleanup
curl -X DELETE http://localhost:4000/favs/track/$TRACK_ID
curl -X DELETE http://localhost:4000/track/$TRACK_ID
curl -X DELETE http://localhost:4000/album/$ALBUM_ID
curl -X DELETE http://localhost:4000/artist/$ARTIST_ID
curl -X DELETE http://localhost:4000/user/$USER_ID
```

---

## Error Examples

### 404 - Not Found

```bash
curl http://localhost:4000/user/00000000-0000-0000-0000-000000000000
```

Response:
```json
{
  "statusCode": 404,
  "message": "User with id 00000000-0000-0000-0000-000000000000 not found",
  "error": "Not Found"
}
```

### 400 - Bad Request (Invalid UUID)

```bash
curl http://localhost:4000/user/invalid-uuid
```

Response:
```json
{
  "statusCode": 400,
  "message": "Validation failed (uuid is expected)",
  "error": "Bad Request"
}
```

### 422 - Unprocessable Entity

```bash
# Try to add non-existent artist to favorites
curl -X POST http://localhost:4000/favs/artist/00000000-0000-0000-0000-000000000000
```

Response:
```json
{
  "statusCode": 422,
  "message": "Artist with id 00000000-0000-0000-0000-000000000000 not found",
  "error": "Unprocessable Entity"
}
```

---

## Using HTTPie (Alternative to curl)

Install: `brew install httpie` or `apt install httpie`

```bash
# Create User
http POST localhost:4000/user login=john password=123

# Get All Users
http GET localhost:4000/user

# Update Password
http PUT localhost:4000/user/USER_ID oldPassword=123 newPassword=456

# Delete User
http DELETE localhost:4000/user/USER_ID
```

---

## Database Direct Access

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres -d home_library

# Queries
SELECT * FROM users;
SELECT * FROM artists;
SELECT * FROM albums;
SELECT * FROM tracks;
SELECT * FROM favorite_artists;
SELECT * FROM favorite_albums;
SELECT * FROM favorite_tracks;

# Exit
\q
```
