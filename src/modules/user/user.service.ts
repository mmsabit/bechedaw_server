import { userCollection, type User } from "./user.model.ts";


const loadAllUser = async(): Promise<User[]> =>{
    const query = userCollection.find();
    return query.toArray();
}

export default{
    loadAllUser
}