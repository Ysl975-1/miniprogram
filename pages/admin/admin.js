const app = getApp()
const { request } = require("../../utils/request.js")

const STATUS_LABELS = [
  { key: "pending",   label: "待处理" },
  { key: "preparing", label: "制作中" },
  { key: "done",      label: "已完成" },
  { key: "cancelled", label: "已取消" }
]

Page({
  data: {
    orders: [], allOrders: [],
    statusLabels: STATUS_LABELS,
    activeFilter: "pending",
    counts: { pending: 0, preparing: 0, done: 0, cancelled: 0 },
    username: ""
  },
  onShow() {
    if (app.globalData.isNavigating) return
    if (!app.getCurrentUser()) {
      app.globalData.isNavigating = true
      wx.reLaunch({ url: "/pages/login/login" })
      return
    }
    if (app.getCurrentUser().role !== "admin") {
      app.globalData.isNavigating = true
      wx.reLaunch({ url: "/pages/home/home" })
      return
    }
    this.setData({ username: app.getCurrentUser().username })
    this.loadOrders()
  },
  async loadOrders() {
    const res = await request({ url: "/order/list" })
    if (res.success) {
      const all = res.data
      const counts = { pending: 0, preparing: 0, done: 0, cancelled: 0 }
      all.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1 })
      this.setData({ allOrders: all, counts })
      this.applyFilter(this.data.activeFilter)
    }
  },
  selectFilter(e) {
    const s = e.currentTarget.dataset.status
    this.setData({ activeFilter: s })
    this.applyFilter(s)
  },
  applyFilter(status) {
    const orders = this.data.allOrders.filter(o => o.status === status)
    this.setData({ orders })
  },
  async changeStatus(e) {
    const { orderno, status } = e.currentTarget.dataset
    const target = STATUS_LABELS.find(s => s.key === status).label
    const ok = await new Promise(r => wx.showModal({
      title: "确认", content: "确定将订单 " + orderno + " 标记为「" + target + "」？",
      success: res => r(res.confirm)
    }))
    if (!ok) return
    const res = await request({
      url: "/order/updateStatus", method: "POST",
      data: { orderNo: orderno, status }
    })
    if (res.success) {
      wx.showToast({ title: "操作成功", icon: "success" })
      this.loadOrders()
    } else {
      wx.showToast({ title: res.msg || "操作失败", icon: "none" })
    }
  },
  logout() {
    app.logout()
    app.globalData.isNavigating = true
    wx.reLaunch({ url: "/pages/login/login" })
  }
})
