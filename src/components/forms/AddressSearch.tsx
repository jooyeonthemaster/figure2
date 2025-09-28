"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button, Modal } from "@/components/ui";

interface AddressSearchProps {
  onAddressSelect: (address: { zipCode: string; address: string }) => void;
  className?: string;
}

// 간단한 우편번호 데이터베이스 (실제로는 API 연동)
const SAMPLE_ADDRESSES = [
  { zipCode: '06234', address: '서울특별시 강남구 테헤란로 427' },
  { zipCode: '06292', address: '서울특별시 강남구 역삼동 123-45' },
  { zipCode: '06311', address: '서울특별시 강남구 삼성동 159-1' },
  { zipCode: '07326', address: '서울특별시 영등포구 여의도동 23-3' },
  { zipCode: '04520', address: '서울특별시 중구 명동2가 54-1' },
  { zipCode: '03722', address: '서울특별시 서대문구 신촌동 134' },
  { zipCode: '02841', address: '서울특별시 성북구 성북동 267-1' },
  { zipCode: '01234', address: '서울특별시 종로구 청와대로 1' },
  { zipCode: '05678', address: '서울특별시 송파구 잠실동 40-1' },
  { zipCode: '09876', address: '서울특별시 마포구 홍대입구역 123' }
];

const AddressSearch: React.FC<AddressSearchProps> = ({ onAddressSelect, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState(SAMPLE_ADDRESSES);

  // 주소 검색
  const handleSearch = (term: string) => {
    setSearchTerm(term);
    
    if (!term.trim()) {
      setSearchResults(SAMPLE_ADDRESSES);
      return;
    }

    const filtered = SAMPLE_ADDRESSES.filter(addr => 
      addr.address.toLowerCase().includes(term.toLowerCase()) ||
      addr.zipCode.includes(term)
    );
    
    setSearchResults(filtered);
  };

  // 주소 선택
  const handleSelectAddress = (address: { zipCode: string; address: string }) => {
    onAddressSelect(address);
    setIsOpen(false);
    setSearchTerm('');
    setSearchResults(SAMPLE_ADDRESSES);
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        variant="outline"
        size="md"
        className={className}
        icon={
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        }
      >
        주소 검색
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="주소 검색"
        size="md"
      >
        <div className="space-y-4">
          {/* 검색 입력 */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="동명(읍면동)이나 도로명을 입력하세요"
              className="w-full p-3 border border-border rounded-xl bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
              autoFocus
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* 검색 결과 */}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {searchResults.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🔍</div>
                <p className="text-muted-foreground">검색 결과가 없습니다</p>
              </div>
            ) : (
              searchResults.map((addr, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleSelectAddress(addr)}
                  className="w-full p-3 text-left border border-border rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="font-medium text-foreground text-sm">
                    [{addr.zipCode}]
                  </div>
                  <div className="text-muted-foreground text-sm mt-1">
                    {addr.address}
                  </div>
                </motion.button>
              ))
            )}
          </div>

          {/* 안내 메시지 */}
          <div className="p-3 bg-muted/20 rounded-lg">
            <div className="flex items-start gap-2">
              <span className="text-info">💡</span>
              <div className="text-xs text-muted-foreground">
                <p className="font-medium mb-1">주소 검색 팁</p>
                <p>• 동명: "역삼동", "청담동" 등</p>
                <p>• 도로명: "테헤란로", "강남대로" 등</p>
                <p>• 우편번호: "06234" 등</p>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export { AddressSearch };


