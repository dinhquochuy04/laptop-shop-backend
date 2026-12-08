const taoIdTiepTheo = async (Model) => {
  const cuoi = await Model.findOne().sort({ _id: -1 }).select('_id');
  return cuoi ? cuoi._id + 1 : 1;
};

module.exports = taoIdTiepTheo;