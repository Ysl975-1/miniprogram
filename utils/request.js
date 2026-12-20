const app = getApp()

function request(options) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: app.globalData.baseUrl + options.url,
      method: options.method || "GET",
      data: options.data,
      timeout: 8000,
      header: Object.assign({
        "Content-Type": "application/json",
        "Authorization": wx.getStorageSync("token") || ""
      }, (() => {
        const user = app.getCurrentUser()
        if (!user) return {}
        return { "X-Username": user.username, "X-Role": user.role }
      })()),
      success(res) {
        const body = res.data
        if (body && typeof body === "object" && "success" in body) {
          resolve(body)
        } else if (body && typeof body === "object") {
          resolve({ success: true, data: body, msg: "ok" })
        } else {
          resolve({ success: true, data: body, msg: "ok" })
        }
      },
      fail(err) {
        resolve({ success: false, data: null, msg: (err && err.errMsg) || "网络错误" })
      }
    })
  })
}

module.exports = { request }
