const app = getApp()
const { request } = require("../../utils/request.js")

Page({
  data: { orders: [] },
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
    this.loadOrders()
  },
  async loadOrders() {
    const res = await request({ url: "/order/list" })
    if (res.success) {
      const orders = res.data.map(o => ({
        ...o,
        itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
        items: o.items.map(i => ({
          ...i,
          subtotalText: "¥" + (i.price * i.quantity).toFixed(2)
        }))
      }))
      this.setData({ orders })
    }
  }
})
