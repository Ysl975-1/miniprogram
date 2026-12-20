const app = getApp()
const { request } = require("../../utils/request.js")
const storeMod = require("../../utils/store.js")

Page({
  data: {
    food: null,
    loading: true
  },

  onShow() {
    if (!app.getCurrentUser()) { wx.reLaunch({ url: "/pages/login/login" }); return }
    if (app.getCurrentUser().role === "admin") { wx.reLaunch({ url: "/pages/admin/admin" }); return }
  },

  onLoad(options) {
    const id = options && options.id ? Number(options.id) : null
    if (!id) {
      wx.showToast({ title: "参数错误", icon: "none" })
      setTimeout(() => wx.navigateBack(), 800)
      return
    }
    this.foodId = id
    this.loadDetail()
  },

  async loadDetail() {
    this.setData({ loading: true })
    const res = await request({ url: "/food/detail", method: "GET", data: { id: this.foodId } })
    if (res.success) {
      const food = res.data
      const ingredients = (food.ingredients || []).map(ing => ({
        ...ing,
        amountText: ing.amount
      }))
      this.setData({
        food: {
          ...food,
          priceText: storeMod.formatPrice(food.price),
          ingredients
        },
        loading: false
      })
    } else {
      this.setData({ loading: false })
      wx.showToast({ title: res.msg || "加载失败", icon: "none" })
    }
  },

  addToCart() {
    const food = this.data.food
    if (!food) return
    let cart = storeMod.getCart()
    const ex = cart.find(i => i.id === food.id)
    if (ex) ex.quantity += 1
    else cart.push({ id: food.id, name: food.name, price: food.price, quantity: 1 })
    storeMod.saveCart(cart)
    wx.showToast({ title: "已加入购物车", icon: "success", duration: 800 })
  },

  goCart() { wx.switchTab({ url: "/pages/cart/cart" }) }
})
