import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { RoutesEnum } from "../../routsEnum";
import "../../styles/Client.css";
import { useUserContext } from "../../context/user.context";
import Card from "../../components/Shared/Card";
import ModalComponent, {
  closeModal,
} from "../../components/Admin/Modals/ModalComponent";
import AddUserForm from "../../components/Admin/Forms/AddUserForm";

// MySQL vraća 0/1, a NULL (stari redovi bez vrijednosti) se tretira kao aktivan
const isInactive = (value: unknown) => value === 0 || value === false;

function Users() {
  const {
    user,
    addUser,
    setUserInActive,
    setUserActive,
    setSelectedUserId,
    refreshUser,
  } = useUserContext();

  // Tip ref-a mora biti prilagođen za asinkroni submit
  const formRef = useRef<{ submit: () => Promise<void> } | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (newUser: {
    username: string;
    password: string;
    first_name: string;
    last_name: string;
  }) => {
    const success = await addUser({
      id: "",
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      username: newUser.username,
      password: newUser.password,
      is_active: true,
    });

    await refreshUser();

    if (success) closeModal();
  };

  // Update user: set the selected user ID and navigate
  const updateUser = (id: string) => {
    setSelectedUserId(id);
    navigate(`${RoutesEnum.ADMIN_UPDATE_USER_URL}/${id}`);
  };

  return (
    <div className="main-container">
      <ModalComponent
        addButton="Novi korisnik"
        title="Novi korisnik"
        bodyContent={
          <AddUserForm ref={formRef as React.Ref<any>} submitForm={handleSubmit} />
        }
        primaryButtonText="Dodaj"
        secondaryButtonText="Zatvori"
        onPrimaryButtonClick={() => {
          formRef.current?.submit();
        }}
      />

      <div className="display">
        {user.map((u) => (
          <Card
            key={u.id}
            layout="user"
            locality={`${u.first_name} ${u.last_name}`}
            editText="Uredi"
            deleteText="Isključi"
            undeleteText="Uključi"
            isDeleted={isInactive(u.is_active)}
            update={() => updateUser(u.id)}
            onInActive={() => setUserInActive(u.id)}
            onActive={() => setUserActive(u.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default Users;
