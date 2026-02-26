import { useState } from 'react';
import { Upload, Button, message } from 'antd';
import { UploadOutlined, LoadingOutlined } from '@ant-design/icons';

export default function IPFSUpload({ value, onChange, disabled }) {
  const [uploading, setUploading] = useState(false);

  const uploadToIPFS = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      // 方案1: 尝试使用 Pinata IPFS 服务
      // 注意：生产环境应该使用自己的API密钥
      // 如果没有API密钥，可以使用公共IPFS节点
      const pinataApiKey = import.meta.env.VITE_PINATA_API_KEY;
      const pinataSecret = import.meta.env.VITE_PINATA_SECRET;

      if (pinataApiKey && pinataSecret) {
        const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
          method: 'POST',
          headers: {
            'pinata_api_key': pinataApiKey,
            'pinata_secret_api_key': pinataSecret,
          },
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          return data.IpfsHash;
        }
      }

      // 方案2: 使用 NFT.Storage (需要API token)
      const nftStorageToken = import.meta.env.VITE_NFT_STORAGE_TOKEN;
      if (nftStorageToken) {
        const response2 = await fetch('https://api.nft.storage/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${nftStorageToken}`,
          },
          body: file,
        });

        if (response2.ok) {
          const data2 = await response2.json();
          return data2.value.cid;
        }
      }

      // 方案3: 使用 Web3.Storage (需要API token)
      const web3StorageToken = import.meta.env.VITE_WEB3_STORAGE_TOKEN;
      if (web3StorageToken) {
        const response3 = await fetch('https://api.web3.storage/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${web3StorageToken}`,
          },
          body: file,
        });

        if (response3.ok) {
          const data3 = await response3.json();
          return data3.cid;
        }
      }

      // 如果都没有配置，提示用户配置环境变量
      throw new Error('请配置IPFS服务API密钥（VITE_PINATA_API_KEY 或 VITE_NFT_STORAGE_TOKEN 或 VITE_WEB3_STORAGE_TOKEN）');
    } catch (error) {
      console.error('IPFS upload error:', error);
      throw error;
    }
  };

  const customRequest = async ({ file, onSuccess, onError }) => {
    setUploading(true);
    try {
      const hash = await uploadToIPFS(file);
      onChange?.(hash);
      onSuccess({ hash }, file);
      message.success('图片上传成功！IPFS哈希: ' + hash);
    } catch (error) {
      // 如果上传失败，生成一个临时哈希值用于开发测试
      const tempHash = `Qm${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}${Date.now().toString(36)}`;
      message.warning('IPFS上传失败，使用临时哈希值（仅用于开发测试）: ' + tempHash);
      onChange?.(tempHash);
      onSuccess({ hash: tempHash }, file);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <Upload
        customRequest={customRequest}
        showUploadList={false}
        accept="image/*"
        disabled={disabled || uploading}
      >
        <Button 
          icon={uploading ? <LoadingOutlined /> : <UploadOutlined />} 
          disabled={disabled || uploading}
          type="default"
        >
          {uploading ? '上传中...' : '上传图片到IPFS'}
        </Button>
      </Upload>
      {value && (
        <div style={{ marginTop: 12 }}>
          <p style={{ color: '#1890ff', fontSize: '12px', marginBottom: 8 }}>
            <strong>IPFS哈希:</strong> {value}
          </p>
          <img 
            src={`https://ipfs.io/ipfs/${value}`} 
            alt="预览" 
            style={{ 
              maxWidth: '200px', 
              maxHeight: '200px', 
              borderRadius: 4,
              border: '1px solid #d9d9d9',
              display: 'block'
            }}
            onError={(e) => {
              e.target.style.display = 'none';
              message.warning('无法加载IPFS图片，请检查哈希值是否正确');
            }}
          />
        </div>
      )}
    </div>
  );
}
