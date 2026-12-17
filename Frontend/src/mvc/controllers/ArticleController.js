import { api } from '../../api'
import { Article } from '../models/Article'

export class ArticleController {
  constructor() {
    this.articleModel = Article
  }

  async getArticles() {
    return (await api.articles.list()).map(Article.fromBackend)
  }

  async getArticlesDetail(id) {
    return Article.fromBackend(await api.articles.get(id))
  }
}
