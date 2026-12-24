import { Router, raw } from 'express'
import sharp from 'sharp'
import { Audit, Player, PlayerPhoto } from './db.js'
import { fail, found, send, wrap } from './http.js'
import { staff } from './auth.js'

export const photos = Router()

// Shared images have a null owner. Never list another reader's private uploads.
export async function attachPhotos(players, user) {
  const docs = await PlayerPhoto.find({
    player: { $in: players.map((p) => p.key) },
    owner: { $in: [user._id, null] },
  }).lean()
  const byKey = new Map(players.map((p) => [p.key, p]))
  for (const doc of docs) {
    const field = doc.owner ? 'personalPhoto' : 'sharedPhoto'
    byKey.get(doc.player)[field] =
      '/api/v1/players/' +
      encodeURIComponent(doc.player) +
      '/photo/' +
      doc._id +
      '?v=' +
      doc.updatedAt.getTime()
  }
}

photos.get(
  '/:key/photo/:id',
  wrap(async (req, res) => {
    const photo = await found(
      PlayerPhoto.findOne({
        _id: req.params.id,
        player: req.params.key,
        owner: { $in: [req.user._id, null] },
      }).select('+image'),
      'Photo not found',
    )
    res.type('image/webp').send(photo.image)
  }),
)

function scope(req, res, next) {
  if (req.query.scope && !['shared', 'personal'].includes(req.query.scope))
    fail(400, 'Invalid photo scope')
  const shared = req.query.scope === 'shared'
  req.photoKey = { player: req.params.key, owner: shared ? null : req.user._id }
  if (shared) return staff(req, res, next)
  next()
}
async function finish(req, res, action) {
  if (!req.photoKey.owner)
    await Audit.create({
      user: req.user._id,
      action: action + ' player photo',
      record: req.params.key,
    })
  send(res, { key: req.params.key })
}

photos.put(
  '/:key/photo',
  scope,
  raw({ type: ['image/png', 'image/jpeg', 'image/webp'], limit: '5mb' }),
  wrap(async (req, res) => {
    await found(Player.exists({ key: req.params.key }), 'Player not found')
    if (!Buffer.isBuffer(req.body))
      fail(400, 'Choose a JPEG, PNG or WebP image')
    let image
    try {
      const input = sharp(req.body, { limitInputPixels: 25000000 })
      const meta = await input.metadata()
      if (!['png', 'jpeg', 'webp'].includes(meta.format) || meta.pages > 1)
        throw Error('Unsupported image')
      image = await input
        .rotate()
        .resize(400, 400)
        .webp({ quality: 86 })
        .toBuffer()
    } catch {
      fail(400, 'Use a valid still JPEG, PNG or WebP up to 25 megapixels')
    }
    await PlayerPhoto.updateOne(
      req.photoKey,
      { $set: { image } },
      { upsert: true },
    )
    await finish(req, res, 'Updated')
  }),
)
photos.delete(
  '/:key/photo',
  scope,
  wrap(async (req, res) => {
    await found(PlayerPhoto.findOneAndDelete(req.photoKey), 'Photo not found')
    await finish(req, res, 'Removed')
  }),
)
