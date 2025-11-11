import {Button as AntButton} from 'antd'
import { useLock } from '../hooks/useLock'

const Button = ({onClick,...props})=>{
    const [loading, run] = useLock(onClick || (()=> {}))
    return <AntButton loading={loading} {...props} onClick={run}/>
}

export default Button