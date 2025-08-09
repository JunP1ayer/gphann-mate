# フォローマップMVP仕様（修正版）

## プロジェクト概要

* プロジェクト名（GCP）: `フォローマップ`
* コンセプト: フォローした人が訪れたお店だけが自分の地図に表示されるSNS
* コア価値:
  * 信頼性: 知人・著名人の実際の訪問のみ
  * 話題性: 共通の訪問体験を話題にできる
* 店舗データは必ず **Google Places API** から取得（手入力不可）
* 投稿は必ず **写真1枚以上＋動画1本以上** を添付

## データ設計

### users

| column        | type        | constraints            | notes       |
| ------------- | ----------- | ---------------------- | ----------- |
| id            | uuid        | PK (Supabase Auth UID) |             |
| username      | text        | UNIQUE, NOT NULL       | ログインID兼URL用 |
| display\_name | text        |                        | 表示名（重複可）    |
| avatar\_url   | text        |                        |             |
| bio           | text        |                        |             |
| created\_at   | timestamptz | default now()          |             |

### follows

| column      | type        | constraints       | notes      |
| ----------- | ----------- | ----------------- | ---------- |
| follower_id | uuid        | PK, FK → users.id | フォローする人    |
| followee_id | uuid        | PK, FK → users.id | フォローされる人   |
| created_at  | timestamptz | default now()     |            |

**RLS**

```sql
CREATE POLICY "select follows"
ON public.follows FOR SELECT TO authenticated USING (true);

CREATE POLICY "insert follows"
ON public.follows FOR INSERT TO authenticated
WITH CHECK (auth.uid() = follower_id AND follower_id <> followee_id);

CREATE POLICY "delete own follows"
ON public.follows FOR DELETE TO authenticated
USING (auth.uid() = follower_id);
```

### places

| column             | type             | constraints      | notes                |
| ------------------ | ---------------- | ---------------- | -------------------- |
| id                 | uuid             | PK               | 内部用                  |
| google\_place\_id  | text             | UNIQUE, NOT NULL | Google APIのplace\_id |
| name               | text             | NOT NULL         | 店舗名                  |
| formatted\_address | text             |                  |                      |
| lat                | double precision | NOT NULL         |                      |
| lng                | double precision | NOT NULL         |                      |
| place\_types       | text\[]          |                  |                      |
| cached\_at         | timestamptz      | default now()    |                      |

**インデックス**

```sql
CREATE EXTENSION IF NOT EXISTS cube;
CREATE EXTENSION IF NOT EXISTS earthdistance;
CREATE INDEX idx_places_earth
ON public.places USING gist (ll_to_earth(lat, lng));
```

### posts

| column      | type        | constraints               | notes |
| ----------- | ----------- | ------------------------- | ----- |
| id          | uuid        | PK                        |       |
| user\_id    | uuid        | FK → users.id             | 投稿者   |
| place\_id   | uuid        | FK → places.id            |       |
| content     | text        | max 140 chars             | コメント  |
| photo\_url  | text        | NOT NULL                  |       |
| video\_url  | text        | NOT NULL                  |       |
| visibility  | enum        | followers / mutual / list |       |
| created\_at | timestamptz | default now()             |       |

**RLS（可視範囲）**

```sql
USING (
  user_id = auth.uid()
  OR (
    visibility = 'followers' AND EXISTS (
      SELECT 1 FROM public.follows
      WHERE follower_id = auth.uid() AND followee_id = user_id
    )
  )
  OR (
    visibility = 'mutual' AND EXISTS (
      SELECT 1 FROM public.follows f1
      JOIN public.follows f2
        ON f1.follower_id = auth.uid()
       AND f1.following_id = user_id
       AND f2.follower_id = user_id
       AND f2.following_id = auth.uid()
    )
  )
  OR (
    visibility = 'list' AND EXISTS (
      SELECT 1 FROM public.list_members lm
      JOIN public.lists l ON l.id = lm.list_id
      WHERE l.creator_id = user_id AND lm.user_id = auth.uid()
    )
  )
);
```

### interests

| column  | type | constraints       | notes |
| ------- | ---- | ----------------- | ----- |
| user_id | uuid | PK, FK → users.id |       |
| tag     | text | PK                |       |

### want_to_go

| column  | type | constraints       | notes |
| ------- | ---- | ----------------- | ----- |
| user_id | uuid | PK, FK → users.id |       |
| post_id | uuid | PK, FK → posts.id |       |

## API設計

### GET /feed

* フォロー中ユーザーの最新投稿
* place\_id, photo/video URL, comment, user info, like count など返す
* 半径検索は Supabase RPC `get_posts_in_radius(lat, lng, radius_meters)` を使用

### POST /posts

```ts
// body
{
  place_uuid: string, // places.id
  content: string,
  photo_url: string,
  video_url: string,
  visibility: "followers" | "mutual" | "list"
}
```

### GET /places/search

* Google Places API Autocompleteを叩く
* 同一検索〜詳細取得間は同じ **sessiontoken** を利用

```ts
export function newPlacesSessionToken() {
  // window.google.maps.places ロード後
  // @ts-ignore
  return new google.maps.places.AutocompleteSessionToken();
}
```

## マップUI仕様

* 初期表示位置: 現在地（許可なしの場合は全国ビュー）
* ピン: 投稿者のアバターをAdvancedMarkerElementに載せて表示
* ピンタップでカード（写真＋動画＋コメント＋投稿者）
* カードはInstagramのような縦長スワイプ式
* 「行きたい」ボタンで want\_to\_go に登録

## メディア処理

* MVPはクライアント側で解像度縮小＋容量圧縮
* サーバーはSupabase Storageに保存（publicバケット）
* 本番はSupabase Edge Functionsで圧縮・変換に移行予定

## 環境変数

* NEXT\_PUBLIC\_GOOGLE\_MAPS\_API\_KEY = Google Maps + Places共用
* NEXT\_PUBLIC\_SUPABASE\_URL
* NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY
* SUPABASE\_SERVICE\_ROLE\_KEY（サーバー専用）

## パフォーマンス・課金対策

* Google Places APIは sessiontoken を必須運用
* 投稿一覧はRPC経由でまとめ取得（JOIN+RLSフィルタ）
* 画像はWebP、動画はmp4(H.264)推奨

## 技術スタック

* **Frontend**: Next.js 14 (App Router) + TypeScript + TailwindCSS
* **Backend**: Supabase (PostgreSQL + Auth + Storage)
* **Maps**: Google Maps API + Places API
* **Authentication**: Supabase Auth (メール認証)
* **Real-time**: Supabase Realtime subscriptions
* **Deployment**: Vercel