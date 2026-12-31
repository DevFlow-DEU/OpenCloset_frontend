import '../../../components/share.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/Header/Header';
import { Button } from '../../../components/Button/Button';
import Input from '../../../components/Input/Input';
import Alert from '../../../components/Alert/Alert';
import { getAccessToken } from '../../../api/token';
import { useDeleteAccount } from '../hooks';
import { ApiError } from '../../../api/http';
import styles from './DeleteAccount.module.css';

type AlertState = { type: 'confirm' } | { type: 'error'; message: string };

const deletionItems = [
  {
    title: '회원 계정 및 프로필 정보',
    description: '이메일, 닉네임 등 계정 정보와 인증 정보 및 프로필 사진',
  },
  {
    title: '회원 위치 정보',
    description: '내 동네 주소와 상품에 등록한 거래 장소 및 상세 주소',
  },
  {
    title: '거래 내역 및 상품 정보',
    description:
      '대여 상태·기간·가격 등 거래 정보와 등록한 상품의 설명 및 사진',
  },
  {
    title: '채팅 내역',
    description: '채팅방, 주고받은 메시지와 채팅에 첨부한 이미지',
  },
  {
    title: '기타 계정 연결 정보',
    description: '관심 상품(찜) 등 회원 계정에 연결된 정보',
  },
];

export default function DeleteAccount() {
  const [password, setPassword] = useState('');
  const [alertState, setAlertState] = useState<AlertState | null>(null);
  const token = getAccessToken();
  const navigate = useNavigate();
  const deleteAccount = useDeleteAccount();

  useEffect(() => {
    if (!token) navigate('/login');
  }, [token, navigate]);

  const submitDeletion = () => {
    deleteAccount.mutate(password, {
      onSuccess: () => navigate('/delete-account-complete'),
      onError: (error) => {
        if (error instanceof ApiError && error.status === 401) {
          setAlertState({ type: 'error', message: '탈퇴 권한이 없습니다.' });
        } else if (error instanceof ApiError && error.status === 400) {
          setAlertState({
            type: 'error',
            message: '비밀번호가 일치하지 않습니다.',
          });
        } else {
          setAlertState({
            type: 'error',
            message: '현재 회원탈퇴를 이용할 수 없습니다. 잠시후 이용해주세요.',
          });
        }
      },
    });
  };

  return (
    <>
      <Header.Root>
        <Header.BackButton />
        <Header.CenterTitle title="회원 탈퇴" />
      </Header.Root>

      <main className={styles.page}>
        <section className={styles.intro}>
          <span className={styles.eyebrow}>OPEN CLOSET ACCOUNT</span>
          <h1>오픈클로젯 회원 탈퇴</h1>
          <p>탈퇴 신청 방법과 삭제되는 회원 정보를 확인해주세요.</p>
        </section>

        <section className={styles.card} aria-labelledby="deletion-info-title">
          <div className={styles.cardHeading}>
            <span className={styles.step}>01</span>
            <div>
              <h2 id="deletion-info-title">삭제되는 정보</h2>
              <p>탈퇴가 완료되면 다음 회원 정보가 삭제됩니다.</p>
            </div>
          </div>

          <ul className={styles.dataList}>
            {deletionItems.map((item) => (
              <li className={styles.dataItem} key={item.title}>
                <span className={styles.bullet} aria-hidden="true" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className={styles.retention}>
            <strong>보관 기간</strong>
            <p>회원 정보는 탈퇴 완료 시 삭제되며, 별도로 보관되지 않습니다.</p>
          </div>
        </section>

        <section className={styles.card} aria-labelledby="deletion-steps-title">
          <div className={styles.cardHeading}>
            <span className={styles.step}>02</span>
            <div>
              <h2 id="deletion-steps-title">탈퇴 신청 방법</h2>
              <p>아래 순서에 따라 계정 삭제를 요청할 수 있습니다.</p>
            </div>
          </div>

          <ol className={styles.stepsList}>
            <li>로그인 후 마이페이지에서 ‘내 정보 관리’를 선택합니다.</li>
            <li>‘회원탈퇴’를 선택하고 비밀번호를 입력합니다.</li>
            <li>‘탈퇴하기’를 누른 뒤 최종 확인하면 신청이 완료됩니다.</li>
          </ol>
        </section>

        <section className={styles.passwordSection} aria-label="비밀번호 확인">
          <Input
            label="비밀번호 확인"
            type="password"
            placeholder="비밀번호 입력"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </section>
      </main>

      <div className={styles.fixedAction}>
        <Button
          variant="primary"
          type="button"
          disabled={password.trim().length === 0 || deleteAccount.isPending}
          onClick={() => setAlertState({ type: 'confirm' })}
        >
          {deleteAccount.isPending ? '탈퇴 처리 중...' : '탈퇴하기'}
        </Button>
      </div>

      {alertState?.type === 'confirm' && (
        <Alert
          icon="warning"
          title="정말 오픈 클로젯을 떠나시겠어요?"
          description={
            <>
              탈퇴가 완료되면 기존 계정으로 로그인할 수 없으며,
              <br />
              회원 정보와 위치, 거래·상품·채팅 정보가 삭제됩니다.
            </>
          }
          buttons="delete"
          onConfirm={() => {
            setAlertState(null);
            submitDeletion();
          }}
          onCancel={() => setAlertState(null)}
        />
      )}

      {alertState?.type === 'error' && (
        <Alert
          icon="warning"
          title="오류"
          description={alertState.message}
          buttons="confirm"
          onConfirm={() => setAlertState(null)}
        />
      )}
    </>
  );
}
