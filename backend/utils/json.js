const HIDDEN = ['_id', 'password', 'tokenVersion', 'tokenHash', 'active']

export const toJSON = {
  virtuals: true,
  versionKey: false,
  transform(_, ret) {
    if (ret._id) ret.id = String(ret._id)
    for (const key of HIDDEN) delete ret[key]
    return ret
  },
}
