import { userCollection, type User } from "../user/user.model.ts";


const loadAllSeller = async(): Promise<User[]> =>{
    const query = userCollection.find({ role: 'seller' });
    return query.toArray();
}

export default{
    loadAllSeller
}