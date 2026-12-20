const app = getApp()
Page({
  data: { user: null, roleText: "" },
  onShow() {
    if (app.globalData.isNavigating) return
    const user = app.getCurrentUser()
    if (!user) {
      app.globalData.isNavigating = true
      wx.reLaunch({ url: "/pages/login/login" })
      return
    }
    this.setData({ user, roleText: user.role === "admin" ? "管理员" : "普通用户" })
  },
  async logout() {
    const ok = await new Promise(r => wx.showModal({
      title: "确认", content: "确定退出登录吗？", success: res => r(res.confirm)
    }))
    if (!ok) return
    app.logout()
    app.globalData.isNavigating = true
    wx.reLaunch({ url: "/pages/login/login" })
  },
  goAdmin() {
    if (this.data.user && this.data.user.role === "admin") {
      app.globalData.isNavigating = true
      wx.reLaunch({ url: "/pages/admin/admin" })
    }
  }
})
