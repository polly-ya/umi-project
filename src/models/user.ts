export default {
    namespace: 'user',
    state: {
        name: 'Jenny',
    },
    reducers:{
        changeName(state:{name:string},action:{type:string,payload:string}){
            return {
                ...state,
                name:action.payload
            }
        }
    }
}