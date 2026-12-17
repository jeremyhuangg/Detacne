import { api } from '../../api'

export class Article {
  constructor({ articleId = 0, title = '', content = '', imagePath = '', publishDate = null, extra = {} } = {}) {
    this.articleId = articleId
    this.title = title
    this.content = content
    this.imagePath = imagePath
    this.publishDate = publishDate
    this.extra = extra
  }

  static fromApi(a = {}) {
    const { id, title, body, img, date, ...rest } = a
    return new Article({ articleId: id, title, content: body || '', imagePath: img || '', publishDate: date || null, extra: rest })
  }

  static fromBackend(row = {}) {
    return new Article({
      articleId: row.id,
      title: row.judul || '',
      content: row.isi || '',
      imagePath: row.foto || '',
      publishDate: null,
      extra: {
        category: row.kategori,
        desc: row.ringkasan,
        read: '5 menit',
        featured: !!row.status_top,
        status: row.status_terbit ? 'published' : 'draft',
        emoji: 'pen',
        custom: true
      }
    })
  }

  toApi() {
    return { ...this.extra, id: this.articleId, title: this.title, body: this.content, img: this.imagePath, date: this.publishDate }
  }

  toBackend() {
    const payload = {
      judul: this.title,
      kategori: this.extra.category,
      ringkasan: this.extra.desc,
      isi: this.content,
      statusTerbit: this.extra.status !== 'draft',
      statusTop: !!this.extra.featured
    }
    if (this.imagePath) payload.foto = this.imagePath
    return payload
  }

  async create() {
    const row = await api.articles.create(this.toBackend())
    this.articleId = row.id
    return this
  }

  async update() {
    await api.articles.update(this.articleId, this.toBackend())
    return this
  }

  async delete() {
    return api.articles.remove(this.articleId)
  }
}
