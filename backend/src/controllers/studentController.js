

export async function getProfile(req, res) {
  const student = await Student.findOne({ where: { email: req.user.email } })
  res.json(student)
}

export async function updateProfile(req, res) {
  await Student.update(req.body, { where: { email: req.user.email } })
  res.json({ ok: true })
}
