const app = getApp()
const { request } = require("../../utils/request.js")
const storeMod = require("../../utils/store.js")

Page({
  data: { cart: [], totalPriceText: "¥0.00", tableNo: "", remark: "" },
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
    this.refresh()
  },
  refresh() {
    const cart = storeMod.getCart().map(i => ({
      ...i,
      priceText: "¥" + i.price.toFixed(2)
    }))
    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0)
    this.setData({ cart, totalPriceText: storeMod.formatPrice(total) })
  },
  changeQty(e) {
    const { id, delta } = e.currentTarget.dataset
    const cart = storeMod.getCart()
    const item = cart.find(i => i.id === id)
    if (!item) return
    item.quantity += delta
    if (item.quantity <= 0) cart.splice(cart.indexOf(item), 1)
    storeMod.saveCart(cart)
    this.refresh()
  },
  onTableNo(e) { this.setData({ tableNo: e.detail.value }) },
  onRemark(e)  { this.setData({ remark: e.detail.value }) },
  goHome() { wx.switchTab({ url: "/pages/home/home" }) },
  async submit() {
    const { cart, tableNo, remark } = this.data
    if (cart.length === 0) { wx.showToast({ title: "购物车为空", icon: "none" }); return }
    if (!tableNo)          { wx.showToast({ title: "请填写桌号",   icon: "none" }); return }
    const res = await request({
      url: "/order/create", method: "POST",
      data: { items: cart, tableNo, remark }
    })
    if (res.success) {
      storeMod.saveCart([])
      wx.showToast({ title: "下单成功", icon: "success" })
      setTimeout(() => wx.switchTab({ url: "/pages/my-orders/my-orders" }), 800)
    } else {
      wx.showToast({ title: res.msg || "下单失败", icon: "none" })
    }
  }
})
