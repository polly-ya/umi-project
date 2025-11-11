import React from 'react';
import styles from './index.less';
import { connect } from 'dva';
import Button from '../../components/LoadingButton'

const UserPage: React.FC = (props) => {
  const [count,setCount] = React.useState(0);

  function changeNamaFn () {
    props.dispatch({
      type: 'user/changeName',
      payload: 'Jerry'
    });
  }

  const handleClick = async () => {
    console.log('Button clicked, starting async operation...',count);
    // 模拟异步请求
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log('提交成功')
  }

  return (
    <div>
      <h1 className={styles.title}>Page index</h1>
      <h2>UserName:{props.name}</h2>
      <button onClick={changeNamaFn}>changeName</button>
      <br /><br />
      <h2>count:{count}</h2>
      <button onClick={() => setCount(count + 1)}>count++</button>
      <br /><br />
      <Button onClick={handleClick}>Click Me</Button>
    </div>
  );
};

function mapStateToProps (state: any) {

  return {
    name: state.user.name,
  };
}

export default connect(mapStateToProps)(UserPage);
