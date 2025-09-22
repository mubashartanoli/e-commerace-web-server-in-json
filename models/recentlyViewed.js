import mongoose from 'mongoose';

const RecentlyViewedSchema=mongoose.Schema({
   userId: { type: String ,required:true},
    productId:{type:mongoose.Schema.Types.ObjectId,ref:'product',required:true},
    viewedAt: { type: Date, default: Date.now }
});

const RecentlyViewed = mongoose.model('RecentlyViewed', RecentlyViewedSchema);
export default RecentlyViewed;