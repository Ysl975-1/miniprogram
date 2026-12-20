const app = getApp()
const { request } = require("../../utils/request.js")
const storeMod = require("../../utils/store.js")

Page({
  data: {
    foods: [], categories: ["全部"], activeCategory: "all",
    cart: [], cartCount: 0, loading: true
  },
  onShow() {
    if (app.globalData.isNavigating) return
    if (!app.getCurrentUser()) {
      app.globalData.isNavigating = true
      wx.reLaunch({ url: "/pages/login/login" })
      return
    }
    if (app.getCurrentUser().role === "admin") {
      app.globalData.isNavigating = true
      wx.reLaunch({ url: "/pages/admin/admin" })
      return
    }
    this.loadData()
  },
  async loadData() {
    this.setData({ loading: true })
    const [f1, f2] = await Promise.all([
      request({ url: "/food/list" }),
      request({ url: "/food/categories" })
    ])
    if (f1.success) this.setData({ foods: f1.data })
    if (f2.success) this.setData({ categories: ["全部"].concat(f2.data.filter(c => c !== "all")) })
    this.refreshCart()
    this.setData({ loading: false })
  },
  selectCategory(e) {
    const cat = e.currentTarget.dataset.cat
    this.setData({ activeCategory: cat === "全部" ? "all" : cat })
  },
  refreshCart() {
    const cart = storeMod.getCart()
    this.setData({ cart, cartCount: cart.reduce((s, i) => s + i.quantity, 0) })
  },
  addToCart(e) {
    const id = e.currentTarget.dataset.id
    const food = this.data.foods.find(f => f.id === id)
    if (!food) return
    let cart = storeMod.getCart()
    const ex = cart.find(i => i.id === id)
    if (ex) ex.quantity += 1
    else cart.push({ id, name: food.name, price: food.price, quantity: 1 })
    storeMod.saveCart(cart)
    this.refreshCart()
    wx.showToast({ title: "已加入购物车", icon: "success", duration: 800 })
  },
  goCart() { wx.switchTab({ url: "/pages/cart/cart" }) },
  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: "/pages/food-detail/food-detail?id=" + id })
  }
})
